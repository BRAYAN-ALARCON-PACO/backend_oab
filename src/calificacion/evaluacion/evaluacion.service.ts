import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
  mesesEnRango,
} from '../../common/utils/fecha-la-paz.util';
import { buscarInscripcionVigente } from '../../common/utils/inscripcion-vigente.util';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { cursoDesdeInscripcion } from '../../usuario/supervisa/dto/supervisa-publico';
import { PrioridadActividad } from '../actividad/enums/prioridad-actividad.enum';
import { Actividad } from '../actividad/entities/actividad.entity';
import {
  ActualizarEvaluacionDto,
  CrearEvaluacionDto,
} from './dto/evaluacion.dto';
import {
  evaluacionPublico,
  RELACIONES_EVALUACION,
} from './dto/evaluacion-publico';
import type {
  DetalleNotasTrimestre,
  NotasTutorPublico,
  TrimestreNotasTutor,
} from './dto/evaluacion-tutor-publico';
import { Evaluacion } from './entities/evaluacion.entity';
import {
  aporteCategoria,
  notaTrimestreMateria,
  promedioGeneralNotasTrimestre,
  redondearDosDecimales,
  type CategoriaCalculoNota,
} from './utils/evaluacion-calculo.util';

const RELACIONES_INSCRIPCION_CURSO = {
  paralelo: { grado: { nivel: true } },
} as const;

const ORDEN_CATEGORIA: Record<string, number> = {
  ser: 0,
  saber: 1,
  hacer: 2,
  autoevaluacion: 3,
};

const ORDEN_PRIORIDAD: Record<PrioridadActividad, number> = {
  [PrioridadActividad.ALTA]: 0,
  [PrioridadActividad.MEDIA]: 1,
  [PrioridadActividad.BAJA]: 2,
};

@Injectable()
export class EvaluacionService {
  constructor(
    @InjectRepository(Evaluacion)
    private readonly evaluacionRepo: Repository<Evaluacion>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Actividad)
    private readonly actividadRepo: Repository<Actividad>,
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
  ) {}

  async crear(dto: CrearEvaluacionDto) {
    const { inscripcion, actividad } = await this.assertContexto(
      dto.idInscripcion,
      dto.idActividad,
    );
    await this.assertTrimestreAbiertoPorActividad(actividad.idActividad);
    this.assertParaleloCoincide(inscripcion, actividad);
    this.assertNotaValida(dto.nota, actividad);

    const existente = await this.evaluacionRepo.findOne({
      where: {
        idInscripcion: dto.idInscripcion,
        idActividad: dto.idActividad,
      },
    });
    if (existente) {
      throw new ConflictException(
        'Ya existe una evaluación para esa inscripción y actividad',
      );
    }

    const guardado = await this.evaluacionRepo.save(
      this.evaluacionRepo.create({
        nota: dto.nota.toFixed(2),
        idInscripcion: dto.idInscripcion,
        idActividad: dto.idActividad,
      }),
    );
    return this.obtener(guardado.idEvaluacion);
  }

  async listar() {
    const evaluaciones = await this.evaluacionRepo.find({
      relations: RELACIONES_EVALUACION,
      order: { idEvaluacion: 'DESC' },
    });
    return evaluaciones.map((item) => evaluacionPublico(item));
  }

  listarPorInscripcion(idInscripcion: number) {
    return this.listarFiltrado({ idInscripcion });
  }

  listarPorActividad(idActividad: number) {
    return this.listarFiltrado({ idActividad });
  }

  async obtener(idEvaluacion: number) {
    const evaluacion = await this.buscar(idEvaluacion);
    return evaluacionPublico(evaluacion);
  }

  async promedioGeneralInscripcionTrimestre(
    idInscripcion: number,
    idGrado: number,
    idParalelo: number,
    idTrimestre: number,
  ): Promise<number | null> {
    const detalle = await this.calcularDetalleNotasTrimestre(
      idInscripcion,
      idGrado,
      idParalelo,
      idTrimestre,
    );
    return detalle.promedioGeneral;
  }

  async resumenNotasInscripcionTrimestre(
    idInscripcion: number,
    idGrado: number,
    idParalelo: number,
    idTrimestre: number,
  ): Promise<
    Pick<DetalleNotasTrimestre, 'promedioGeneral' | 'materiasEvaluadas'>
  > {
    const detalle = await this.calcularDetalleNotasTrimestre(
      idInscripcion,
      idGrado,
      idParalelo,
      idTrimestre,
    );
    return {
      promedioGeneral: detalle.promedioGeneral,
      materiasEvaluadas: detalle.materiasEvaluadas,
    };
  }

  async detalleNotasTrimestreInscripcion(
    idInscripcion: number,
    idGrado: number,
    idParalelo: number,
    idTrimestre: number,
  ): Promise<DetalleNotasTrimestre> {
    return this.calcularDetalleNotasTrimestre(
      idInscripcion,
      idGrado,
      idParalelo,
      idTrimestre,
    );
  }

  async promediosMensualesInscripcionEnRango(
    idInscripcion: number,
    fechaIni: string,
    fechaFin: string,
  ): Promise<
    { mes: string; promedioGeneral: number | null; evaluaciones: number }[]
  > {
    const meses = mesesEnRango(fechaIni, fechaFin);
    const evaluaciones = await this.evaluacionRepo.find({
      where: { idInscripcion },
      relations: { actividad: true },
    });
    const porMes = new Map<string, number[]>();
    for (const ev of evaluaciones) {
      const fecha = ev.actividad?.fecha;
      if (!fecha || fecha < fechaIni || fecha > fechaFin) {
        continue;
      }
      const mes = fecha.slice(0, 7);
      const nota = Number(ev.nota);
      if (!Number.isFinite(nota)) {
        continue;
      }
      const lista = porMes.get(mes) ?? [];
      lista.push(nota);
      porMes.set(mes, lista);
    }
    return meses.map((mes) => {
      const notas = porMes.get(mes) ?? [];
      const promedioGeneral =
        notas.length > 0
          ? redondearDosDecimales(
              notas.reduce((total, nota) => total + nota, 0) / notas.length,
            )
          : null;
      return { mes, promedioGeneral, evaluaciones: notas.length };
    });
  }

  async notasTutorPorEstudiante(
    idUsuarioEstudiante: number,
    idTrimestreConsulta?: number,
  ): Promise<NotasTutorPublico> {
    const anioVigente = anioActualEnZonaLaPaz();
    const inscripcion = await buscarInscripcionVigente(
      this.inscripcionRepo,
      idUsuarioEstudiante,
      RELACIONES_INSCRIPCION_CURSO,
    );
    const curso = cursoDesdeInscripcion(inscripcion);
    const vacio: NotasTutorPublico = {
      curso,
      trimestres: [],
      idTrimestreSeleccionado: null,
      promedioGeneral: null,
      materiasEvaluadas: 0,
      materias: [],
    };
    if (!inscripcion) {
      return { ...vacio, curso: null };
    }

    const trimestres = await this.listarTrimestresGestionActual(anioVigente);
    if (!trimestres.length) {
      return vacio;
    }

    const evaluaciones = await this.evaluacionRepo.find({
      where: { idInscripcion: inscripcion.idInscripcion },
      relations: { actividad: true },
    });
    const idTrimestreSeleccionado = this.resolverIdTrimestreNotas(
      trimestres,
      idTrimestreConsulta,
      evaluaciones,
      inscripcion.idGrado,
      inscripcion.idParalelo,
    );

    const detalle = await this.calcularDetalleNotasTrimestre(
      inscripcion.idInscripcion,
      inscripcion.idGrado,
      inscripcion.idParalelo,
      idTrimestreSeleccionado,
      evaluaciones,
    );

    return {
      curso,
      trimestres,
      idTrimestreSeleccionado,
      ...detalle,
    };
  }

  async actualizar(idEvaluacion: number, dto: ActualizarEvaluacionDto) {
    const evaluacion = await this.evaluacionRepo.findOne({
      where: { idEvaluacion },
    });
    if (!evaluacion) {
      throw new NotFoundException('Evaluación no encontrada');
    }
    if (dto.nota === undefined) {
      return this.obtener(idEvaluacion);
    }

    const actividad = await this.actividadRepo.findOne({
      where: { idActividad: evaluacion.idActividad },
    });
    if (!actividad) {
      throw new NotFoundException('Actividad no encontrada');
    }
    await this.assertTrimestreAbiertoPorActividad(actividad.idActividad);
    this.assertNotaValida(dto.nota, actividad);

    evaluacion.nota = dto.nota.toFixed(2);
    await this.evaluacionRepo.save(evaluacion);
    return this.obtener(idEvaluacion);
  }

  async eliminar(idEvaluacion: number) {
    const evaluacion = await this.buscar(idEvaluacion);
    await this.evaluacionRepo.remove(evaluacion);
    return { message: 'Evaluación eliminada' };
  }

  private async listarTrimestresGestionActual(
    anioVigente: number,
  ): Promise<TrimestreNotasTutor[]> {
    const trimestres = await this.trimestreRepo.find({
      order: { numero: 'ASC' },
    });
    return trimestres
      .filter((item) => anioDeCadenaFecha(item.fechaIni) === anioVigente)
      .map((item) => ({
        idTrimestre: item.idTrimestre,
        numero: item.numero,
        fechaIni: item.fechaIni,
        fechaFin: item.fechaFin,
        estado: item.estado,
      }));
  }

  private resolverIdTrimestreNotas(
    trimestres: TrimestreNotasTutor[],
    idTrimestreConsulta: number | undefined,
    evaluaciones: Evaluacion[],
    idGrado: number,
    idParalelo: number,
  ): number {
    const ids = new Set(trimestres.map((item) => item.idTrimestre));
    if (idTrimestreConsulta != null) {
      if (!ids.has(idTrimestreConsulta)) {
        throw new BadRequestException(
          'El trimestre no pertenece a la gestión actual',
        );
      }
      return idTrimestreConsulta;
    }

    const activo = trimestres.find((item) => item.estado);
    if (activo) {
      return activo.idTrimestre;
    }

    const idsConNota = new Set<number>();
    for (const evaluacion of evaluaciones) {
      const actividad = evaluacion.actividad;
      if (
        actividad &&
        actividad.idGrado === idGrado &&
        actividad.idParalelo === idParalelo
      ) {
        idsConNota.add(actividad.idTrimestre);
      }
    }
    for (let i = trimestres.length - 1; i >= 0; i -= 1) {
      if (idsConNota.has(trimestres[i].idTrimestre)) {
        return trimestres[i].idTrimestre;
      }
    }

    return trimestres[trimestres.length - 1].idTrimestre;
  }

  private async calcularDetalleNotasTrimestre(
    idInscripcion: number,
    idGrado: number,
    idParalelo: number,
    idTrimestre: number,
    evaluacionesPrecargadas?: Evaluacion[],
  ): Promise<DetalleNotasTrimestre> {
    const evaluaciones =
      evaluacionesPrecargadas ??
      (await this.evaluacionRepo.find({
        where: { idInscripcion },
        relations: { actividad: true },
      }));
    const notasPorActividad = new Map<number, number>();
    for (const evaluacion of evaluaciones) {
      notasPorActividad.set(evaluacion.idActividad, Number(evaluacion.nota));
    }

    const actividades = await this.actividadRepo.find({
      where: {
        idTrimestre,
        idGrado,
        idParalelo,
      },
      relations: { materia: true, categoria: true },
    });

    const porMateria = new Map<
      number,
      {
        nombre: string;
        porCategoria: Map<number, Actividad[]>;
      }
    >();

    for (const actividad of actividades) {
      if (!porMateria.has(actividad.idMateria)) {
        porMateria.set(actividad.idMateria, {
          nombre: actividad.materia?.nombre ?? '',
          porCategoria: new Map(),
        });
      }
      const materia = porMateria.get(actividad.idMateria)!;
      if (!materia.porCategoria.has(actividad.idCategoria)) {
        materia.porCategoria.set(actividad.idCategoria, []);
      }
      materia.porCategoria.get(actividad.idCategoria)!.push(actividad);
    }

    const materias = [...porMateria.entries()]
      .sort((a, b) => a[1].nombre.localeCompare(b[1].nombre, 'es'))
      .map(([idMateria, datos]) => {
        const categoriasRaw = [...datos.porCategoria.entries()].map(
          ([idCategoria, listaActividades]) => {
            const categoria = listaActividades[0]?.categoria;
            const actividadesOrdenadas = [...listaActividades].sort((a, b) => {
              const prioridad =
                ORDEN_PRIORIDAD[a.prioridad] - ORDEN_PRIORIDAD[b.prioridad];
              if (prioridad !== 0) return prioridad;
              return a.fecha.localeCompare(b.fecha);
            });
            const actividadesDto = actividadesOrdenadas.map((act) => ({
              idActividad: act.idActividad,
              descripcion: act.descripcion,
              prioridad: act.prioridad,
              fecha: act.fecha,
              puntajeMax: Number(act.puntajeMax),
              pesoPorcentaje: Number(act.pesoPorcentaje),
              nota: notasPorActividad.has(act.idActividad)
                ? notasPorActividad.get(act.idActividad)!
                : null,
            }));
            const puntajeMaxCategoria = Number(categoria?.puntajeMax ?? 0);
            const calc: CategoriaCalculoNota = {
              puntajeMax: puntajeMaxCategoria,
              actividades: actividadesDto.map((act) => ({
                puntajeMax: act.puntajeMax,
                pesoPorcentaje: act.pesoPorcentaje,
                nota: act.nota,
              })),
            };
            return {
              idCategoria,
              nombre: categoria?.nombre ?? '',
              puntajeMax: puntajeMaxCategoria,
              actividades: actividadesDto,
              calc,
            };
          },
        );

        categoriasRaw.sort(
          (a, b) =>
            (ORDEN_CATEGORIA[this.normalizarCategoria(a.nombre)] ?? 99) -
            (ORDEN_CATEGORIA[this.normalizarCategoria(b.nombre)] ?? 99),
        );

        const categoriasDto = categoriasRaw.map((item) => ({
          idCategoria: item.idCategoria,
          nombre: item.nombre,
          puntajeMax: item.puntajeMax,
          aporte: redondearDosDecimales(aporteCategoria(item.calc)),
          actividades: item.actividades,
        }));

        return {
          idMateria,
          nombre: datos.nombre,
          notaTrimestre: notaTrimestreMateria(
            categoriasRaw.map((item) => item.calc),
          ),
          categorias: categoriasDto,
        };
      });

    const notasConEvaluacion = materias
      .filter((materia) =>
        materia.categorias.some((categoria) =>
          categoria.actividades.some((actividad) => actividad.nota != null),
        ),
      )
      .map((materia) => materia.notaTrimestre);

    return {
      promedioGeneral: promedioGeneralNotasTrimestre(notasConEvaluacion),
      materiasEvaluadas: notasConEvaluacion.length,
      materias,
    };
  }

  private normalizarCategoria(nombre: string): string {
    return nombre
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/\s+/g, '');
  }

  private async listarFiltrado(where: FindOptionsWhere<Evaluacion>) {
    const evaluaciones = await this.evaluacionRepo.find({
      where,
      relations: RELACIONES_EVALUACION,
      order: { idEvaluacion: 'DESC' },
    });
    return evaluaciones.map((item) => evaluacionPublico(item));
  }

  private async buscar(idEvaluacion: number): Promise<Evaluacion> {
    const evaluacion = await this.evaluacionRepo.findOne({
      where: { idEvaluacion },
      relations: RELACIONES_EVALUACION,
    });
    if (!evaluacion) {
      throw new NotFoundException('Evaluación no encontrada');
    }
    return evaluacion;
  }

  private async assertContexto(
    idInscripcion: number,
    idActividad: number,
  ): Promise<{ inscripcion: Inscripcion; actividad: Actividad }> {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripción no encontrada');
    }
    if (!inscripcion.estado) {
      throw new BadRequestException(
        'No se puede evaluar una inscripción inactiva',
      );
    }
    const actividad = await this.actividadRepo.findOne({
      where: { idActividad },
    });
    if (!actividad) {
      throw new NotFoundException('Actividad no encontrada');
    }
    return { inscripcion, actividad };
  }

  private assertParaleloCoincide(
    inscripcion: Inscripcion,
    actividad: Actividad,
  ): void {
    if (
      inscripcion.idGrado !== actividad.idGrado ||
      inscripcion.idParalelo !== actividad.idParalelo
    ) {
      throw new BadRequestException(
        'La inscripción y la actividad deben ser del mismo paralelo',
      );
    }
  }

  private assertNotaValida(nota: number, actividad: Actividad): void {
    const maximo = Number(actividad.puntajeMax);
    if (nota > maximo) {
      throw new BadRequestException(
        `La nota no puede superar el puntaje máximo de la actividad (${maximo})`,
      );
    }
  }

  private async assertTrimestreAbiertoPorActividad(
    idActividad: number,
  ): Promise<void> {
    const actividad = await this.actividadRepo.findOne({
      where: { idActividad },
    });
    if (!actividad) {
      return;
    }
    const trimestre = await this.trimestreRepo.findOne({
      where: { idTrimestre: actividad.idTrimestre },
    });
    if (trimestre && !trimestre.estado) {
      throw new BadRequestException(
        'El trimestre está cerrado; no se pueden modificar notas',
      );
    }
  }
}
