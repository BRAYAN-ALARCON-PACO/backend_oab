import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { ActividadService } from '../../calificacion/actividad/actividad.service';
import {
  ActualizarActividadDto,
  CrearActividadDto,
} from '../../calificacion/actividad/dto/actividad.dto';
import { Categoria } from '../../calificacion/categoria/entities/categoria.entity';
import { EvaluacionService } from '../../calificacion/evaluacion/evaluacion.service';
import {
  ActualizarEvaluacionDto,
  CrearEvaluacionDto,
  CrearEvaluacionLoteDto,
} from '../../calificacion/evaluacion/dto/evaluacion.dto';
import { Actividad } from '../../calificacion/actividad/entities/actividad.entity';
import { Evaluacion } from '../../calificacion/evaluacion/entities/evaluacion.entity';
import { anioDeCadenaFecha } from '../../common/utils/fecha-la-paz.util';
import { listarInscripcionesParaleloGestion } from '../../common/utils/inscripcion-vigente.util';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import {
  cualitativoDesdeNota,
  estadoAnualDesdeNota,
} from './docente-cualitativo.util';
import { DocenteContextService } from './docente-context.service';
import { redondearDosDecimales } from '../../calificacion/evaluacion/utils/evaluacion-calculo.util';

@Injectable()
export class DocenteCalificacionService {
  constructor(
    private readonly contexto: DocenteContextService,
    private readonly actividadService: ActividadService,
    private readonly evaluacionService: EvaluacionService,
    @InjectRepository(Categoria)
    private readonly categoriaRepo: Repository<Categoria>,
    @InjectRepository(Actividad)
    private readonly actividadRepo: Repository<Actividad>,
    @InjectRepository(Evaluacion)
    private readonly evaluacionRepo: Repository<Evaluacion>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
  ) {}

  async listarCategorias(gestion: number) {
    const categorias = await this.categoriaRepo.find({
      order: { nombre: 'ASC' },
    });
    return categorias
      .filter((item) => anioDeCadenaFecha(item.fecha) === gestion)
      .map((item) => ({
        idCategoria: item.idCategoria,
        nombre: item.nombre,
        puntajeMax: Number(item.puntajeMax),
        descripcion: item.descripcion,
        fecha: item.fecha,
      }));
  }

  async listarActividades(
    idUsuarioDocente: number,
    gestion: number,
    filtros?: {
      idGrado?: number;
      idParalelo?: number;
      idMateria?: number;
      idTrimestre?: number;
    },
  ) {
    const where: FindOptionsWhere<Actividad> = { idUsuarioDocente };
    if (filtros?.idGrado != null) where.idGrado = filtros.idGrado;
    if (filtros?.idParalelo != null) where.idParalelo = filtros.idParalelo;
    if (filtros?.idMateria != null) where.idMateria = filtros.idMateria;
    if (filtros?.idTrimestre != null) where.idTrimestre = filtros.idTrimestre;

    const actividades = await this.actividadRepo.find({
      where,
      relations: { materia: true, categoria: true, trimestre: true },
      order: { fecha: 'DESC', idActividad: 'DESC' },
    });
    return actividades
      .filter((item) => anioDeCadenaFecha(item.fecha) === gestion)
      .map((item) => ({
        idActividad: item.idActividad,
        descripcion: item.descripcion,
        prioridad: item.prioridad,
        puntajeMax: Number(item.puntajeMax),
        pesoPorcentaje: Number(item.pesoPorcentaje),
        fecha: item.fecha,
        idMateria: item.idMateria,
        idTrimestre: item.idTrimestre,
        idCategoria: item.idCategoria,
        idGrado: item.idGrado,
        idParalelo: item.idParalelo,
        materia: item.materia
          ? { idMateria: item.materia.idMateria, nombre: item.materia.nombre }
          : null,
        categoria: item.categoria
          ? {
              idCategoria: item.categoria.idCategoria,
              nombre: item.categoria.nombre,
            }
          : null,
      }));
  }

  async crearActividad(
    idUsuarioDocente: number,
    gestion: number,
    dto: CrearActividadDto,
  ) {
    await this.contexto.assertDictaMateriaCurso(
      idUsuarioDocente,
      dto.idGrado,
      dto.idParalelo,
      dto.idMateria,
      gestion,
    );
    if (anioDeCadenaFecha(dto.fecha) !== gestion) {
      throw new ForbiddenException(
        'La actividad debe pertenecer a la gestión consultada',
      );
    }
    return this.actividadService.crear({
      ...dto,
      idUsuarioDocente,
    });
  }

  async actualizarActividad(
    idUsuarioDocente: number,
    gestion: number,
    idActividad: number,
    dto: ActualizarActividadDto,
  ) {
    const actividad = await this.assertActividadPropia(
      idUsuarioDocente,
      idActividad,
      gestion,
    );
    if (
      dto.idMateria != null ||
      dto.idGrado != null ||
      dto.idParalelo != null
    ) {
      await this.contexto.assertDictaMateriaCurso(
        idUsuarioDocente,
        dto.idGrado ?? actividad.idGrado,
        dto.idParalelo ?? actividad.idParalelo,
        dto.idMateria ?? actividad.idMateria,
        gestion,
      );
    }
    if (dto.fecha != null && anioDeCadenaFecha(dto.fecha) !== gestion) {
      throw new ForbiddenException(
        'La actividad debe pertenecer a la gestión consultada',
      );
    }
    return this.actividadService.actualizar(idActividad, {
      ...dto,
      idUsuarioDocente,
    });
  }

  async eliminarActividad(
    idUsuarioDocente: number,
    gestion: number,
    idActividad: number,
  ) {
    await this.assertActividadPropia(idUsuarioDocente, idActividad, gestion);
    return this.actividadService.eliminar(idActividad);
  }

  async matrizEvaluaciones(
    idUsuarioDocente: number,
    gestion: number,
    idActividad: number,
  ) {
    const actividad = await this.assertActividadPropia(
      idUsuarioDocente,
      idActividad,
      gestion,
    );
    const inscripciones = await listarInscripcionesParaleloGestion(
      this.inscripcionRepo,
      actividad.idGrado,
      actividad.idParalelo,
      gestion,
      { estudiante: { usuario: true } },
    );
    const evaluaciones = await this.evaluacionRepo.find({
      where: { idActividad },
    });
    const porInscripcion = new Map(
      evaluaciones.map((ev) => [ev.idInscripcion, ev]),
    );
    return {
      actividad: {
        idActividad: actividad.idActividad,
        descripcion: actividad.descripcion,
        puntajeMax: Number(actividad.puntajeMax),
      },
      filas: inscripciones.map((ins) => {
        const ev = porInscripcion.get(ins.idInscripcion);
        const usuario = ins.estudiante?.usuario;
        return {
          idInscripcion: ins.idInscripcion,
          idUsuarioEstudiante: ins.idUsuarioEstudiante,
          nombre: usuario
            ? [usuario.nombre, usuario.paterno, usuario.materno]
                .filter(Boolean)
                .join(' ')
            : '',
          idEvaluacion: ev?.idEvaluacion ?? null,
          nota: ev ? Number(ev.nota) : null,
        };
      }),
    };
  }

  async crearEvaluacion(
    idUsuarioDocente: number,
    gestion: number,
    dto: CrearEvaluacionDto,
  ) {
    await this.assertActividadPropia(
      idUsuarioDocente,
      dto.idActividad,
      gestion,
    );
    await this.contexto.assertInscripcionAccesible(
      idUsuarioDocente,
      dto.idInscripcion,
      gestion,
    );
    return this.evaluacionService.crear(dto);
  }

  async actualizarEvaluacion(
    idUsuarioDocente: number,
    gestion: number,
    idEvaluacion: number,
    dto: ActualizarEvaluacionDto,
  ) {
    const evaluacion = await this.evaluacionRepo.findOne({
      where: { idEvaluacion },
    });
    if (!evaluacion) {
      throw new NotFoundException('Evaluación no encontrada');
    }
    await this.assertActividadPropia(
      idUsuarioDocente,
      evaluacion.idActividad,
      gestion,
    );
    return this.evaluacionService.actualizar(idEvaluacion, dto);
  }

  async crearEvaluacionLote(
    idUsuarioDocente: number,
    gestion: number,
    dto: CrearEvaluacionLoteDto,
  ) {
    await this.assertActividadPropia(
      idUsuarioDocente,
      dto.idActividad,
      gestion,
    );
    const resultados: Awaited<ReturnType<EvaluacionService['obtener']>>[] = [];
    for (const item of dto.items) {
      await this.contexto.assertInscripcionAccesible(
        idUsuarioDocente,
        item.idInscripcion,
        gestion,
      );
      const existente = await this.evaluacionRepo.findOne({
        where: {
          idInscripcion: item.idInscripcion,
          idActividad: dto.idActividad,
        },
      });
      if (existente) {
        resultados.push(
          await this.evaluacionService.actualizar(existente.idEvaluacion, {
            nota: item.nota,
          }),
        );
      } else {
        resultados.push(
          await this.evaluacionService.crear({
            idInscripcion: item.idInscripcion,
            idActividad: dto.idActividad,
            nota: item.nota,
          }),
        );
      }
    }
    return { items: resultados };
  }

  async consolidadoNotas(
    idUsuarioDocente: number,
    gestion: number,
    idGrado: number,
    idParalelo: number,
    idMateria: number,
    idTrimestre: number,
  ) {
    await this.contexto.assertDictaMateriaCurso(
      idUsuarioDocente,
      idGrado,
      idParalelo,
      idMateria,
      gestion,
    );
    const inscripciones = await listarInscripcionesParaleloGestion(
      this.inscripcionRepo,
      idGrado,
      idParalelo,
      gestion,
      { estudiante: { usuario: true } },
    );
    const trimestre = await this.contexto.listarTrimestresGestion(gestion);
    const tri = trimestre.find((t) => t.idTrimestre === idTrimestre);
    const estudiantes: {
      idInscripcion: number;
      nombre: string;
      notaTrimestre: number | null;
      promedioGeneral: number | null;
    }[] = [];
    for (const ins of inscripciones) {
      const detalle =
        await this.evaluacionService.detalleNotasTrimestreInscripcion(
          ins.idInscripcion,
          idGrado,
          idParalelo,
          idTrimestre,
        );
      const materia = detalle.materias.find((m) => m.idMateria === idMateria);
      const usuario = ins.estudiante?.usuario;
      estudiantes.push({
        idInscripcion: ins.idInscripcion,
        nombre: usuario
          ? [usuario.nombre, usuario.paterno].filter(Boolean).join(' ')
          : '',
        notaTrimestre: materia?.notaTrimestre ?? null,
        promedioGeneral: detalle.promedioGeneral,
      });
    }
    let tendencia: { mes: string; promedioGeneral: number | null }[] = [];
    if (tri) {
      const primerIns = inscripciones[0];
      if (primerIns) {
        tendencia =
          await this.evaluacionService.promediosMensualesInscripcionEnRango(
            primerIns.idInscripcion,
            tri.fechaIni,
            tri.fechaFin,
          );
      }
    }
    return {
      gestion,
      idGrado,
      idParalelo,
      idMateria,
      idTrimestre,
      estudiantes,
      tendenciaMensual: tendencia,
    };
  }

  async libretaTrimestreMateria(
    idUsuarioDocente: number,
    gestion: number,
    idGrado: number,
    idParalelo: number,
    idMateria: number,
    idTrimestre: number,
  ) {
    await this.contexto.assertDictaMateriaCurso(
      idUsuarioDocente,
      idGrado,
      idParalelo,
      idMateria,
      gestion,
    );
    const trimestre = await this.trimestreRepo.findOne({
      where: { idTrimestre },
    });
    if (!trimestre) {
      throw new NotFoundException('Trimestre no encontrado');
    }
    const paralelo = await this.paraleloRepo.findOne({
      where: { idGrado, idParalelo },
      relations: { grado: { nivel: true } },
    });
    const inscripciones = await listarInscripcionesParaleloGestion(
      this.inscripcionRepo,
      idGrado,
      idParalelo,
      gestion,
      { estudiante: { usuario: true } },
    );

    type CatCol = {
      idCategoria: number;
      nombre: string;
      puntajeMax: number;
      actividades: {
        idActividad: number;
        descripcion: string;
        puntajeMax: number;
        pesoPorcentaje: number;
      }[];
    };
    let categorias: CatCol[] = [];
    let nombreMateria = '';

    const filas: {
      idInscripcion: number;
      nombre: string;
      rude: string;
      notas: Record<number, number | null>;
      aportes: Record<number, number>;
      notaTrimestre: number;
      cualitativo: string | null;
    }[] = [];

    for (const ins of inscripciones) {
      const detalle =
        await this.evaluacionService.detalleNotasTrimestreInscripcion(
          ins.idInscripcion,
          idGrado,
          idParalelo,
          idTrimestre,
        );
      const materia = detalle.materias.find((m) => m.idMateria === idMateria);
      const usuario = ins.estudiante?.usuario;
      const nombre = usuario
        ? [usuario.paterno, usuario.materno, usuario.nombre]
            .filter(Boolean)
            .join(' ')
            .trim()
        : '';

      if (!materia) {
        filas.push({
          idInscripcion: ins.idInscripcion,
          nombre,
          rude: ins.estudiante?.rude ?? '',
          notas: {},
          aportes: {},
          notaTrimestre: 0,
          cualitativo: null,
        });
        continue;
      }

      if (!nombreMateria) {
        nombreMateria = materia.nombre;
      }
      if (!categorias.length) {
        categorias = materia.categorias.map((c) => ({
          idCategoria: c.idCategoria,
          nombre: c.nombre,
          puntajeMax: c.puntajeMax,
          actividades: c.actividades.map((a) => ({
            idActividad: a.idActividad,
            descripcion: a.descripcion,
            puntajeMax: a.puntajeMax,
            pesoPorcentaje: a.pesoPorcentaje,
          })),
        }));
      }

      const notas: Record<number, number | null> = {};
      const aportes: Record<number, number> = {};
      for (const cat of materia.categorias) {
        aportes[cat.idCategoria] = cat.aporte;
        for (const act of cat.actividades) {
          notas[act.idActividad] = act.nota;
        }
      }

      filas.push({
        idInscripcion: ins.idInscripcion,
        nombre,
        rude: ins.estudiante?.rude ?? '',
        notas,
        aportes,
        notaTrimestre: materia.notaTrimestre,
        cualitativo: cualitativoDesdeNota(materia.notaTrimestre),
      });
    }

    return {
      gestion,
      trimestre: { idTrimestre, numero: trimestre.numero },
      materia: { idMateria, nombre: nombreMateria },
      curso: {
        idGrado,
        idParalelo,
        grado: paralelo?.grado?.nombre ?? '',
        paralelo: paralelo?.nombre ?? '',
        nivel: paralelo?.grado?.nivel?.nombre ?? '',
      },
      categorias,
      filas,
    };
  }

  async boletinMateria(
    idUsuarioDocente: number,
    gestion: number,
    idGrado: number,
    idParalelo: number,
    idMateria: number,
    usuario: UsuarioAutenticado,
  ) {
    await this.contexto.assertDictaMateriaCurso(
      idUsuarioDocente,
      idGrado,
      idParalelo,
      idMateria,
      gestion,
    );
    const paralelo = await this.paraleloRepo.findOne({
      where: { idGrado, idParalelo },
      relations: { grado: { nivel: true } },
    });
    const trimestres = await this.contexto.listarTrimestresGestion(gestion);
    const inscripciones = await listarInscripcionesParaleloGestion(
      this.inscripcionRepo,
      idGrado,
      idParalelo,
      gestion,
      { estudiante: { usuario: true } },
    );

    let nombreMateria = '';
    const filas: {
      idInscripcion: number;
      nombre: string;
      rude: string;
      notasTrimestre: (number | null)[];
      notaAnual: number | null;
      estadoAnual: 'PROMOVIDO' | 'REPROBADO' | null;
    }[] = [];

    for (const ins of inscripciones) {
      const notasTrimestre: (number | null)[] = [];
      for (const tri of trimestres) {
        const detalle =
          await this.evaluacionService.detalleNotasTrimestreInscripcion(
            ins.idInscripcion,
            idGrado,
            idParalelo,
            tri.idTrimestre,
          );
        const materia = detalle.materias.find((m) => m.idMateria === idMateria);
        if (materia && !nombreMateria) {
          nombreMateria = materia.nombre;
        }
        notasTrimestre.push(materia?.notaTrimestre ?? null);
      }
      const conNota = notasTrimestre.filter((n): n is number => n != null);
      const notaAnual =
        conNota.length > 0
          ? redondearDosDecimales(
              conNota.reduce((a, b) => a + b, 0) / conNota.length,
            )
          : null;
      const usuarioEst = ins.estudiante?.usuario;
      filas.push({
        idInscripcion: ins.idInscripcion,
        nombre: usuarioEst
          ? [usuarioEst.paterno, usuarioEst.materno, usuarioEst.nombre]
              .filter(Boolean)
              .join(' ')
              .trim()
          : '',
        rude: ins.estudiante?.rude ?? '',
        notasTrimestre,
        notaAnual,
        estadoAnual: estadoAnualDesdeNota(notaAnual),
      });
    }

    const estadisticas = trimestres.map((tri, idx) => {
      const notas = filas
        .map((f) => f.notasTrimestre[idx])
        .filter((n): n is number => n != null);
      const total = notas.length;
      const aprobados = notas.filter((n) => n >= 51).length;
      const reprobados = total - aprobados;
      return {
        idTrimestre: tri.idTrimestre,
        numero: tri.numero,
        total,
        aprobados,
        reprobados,
        aprobadosPct: total ? Math.round((aprobados / total) * 100) : 0,
        reprobadosPct: total ? Math.round((reprobados / total) * 100) : 0,
      };
    });

    return {
      gestion,
      encabezado: {
        docente: [usuario.nombre, usuario.paterno, usuario.materno]
          .filter(Boolean)
          .join(' '),
        materia: nombreMateria,
        grado: paralelo?.grado?.nombre ?? '',
        paralelo: paralelo?.nombre ?? '',
        nivel: paralelo?.grado?.nivel?.nombre ?? '',
      },
      trimestres: trimestres.map((t) => ({
        idTrimestre: t.idTrimestre,
        numero: t.numero,
      })),
      estadisticas,
      filas,
    };
  }

  private async assertActividadPropia(
    idUsuarioDocente: number,
    idActividad: number,
    gestion: number,
  ): Promise<Actividad> {
    const actividad = await this.actividadRepo.findOne({
      where: { idActividad },
    });
    if (!actividad || actividad.idUsuarioDocente !== idUsuarioDocente) {
      throw new NotFoundException('Actividad no encontrada');
    }
    if (anioDeCadenaFecha(actividad.fecha) !== gestion) {
      throw new NotFoundException('Actividad no encontrada');
    }
    return actividad;
  }
}
