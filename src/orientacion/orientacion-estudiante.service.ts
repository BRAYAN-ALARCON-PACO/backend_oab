import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import {
  anioActualEnZonaLaPaz,
  fechaCadenaHoyEnZonaLaPaz,
} from '../common/utils/fecha-la-paz.util';
import {
  NOTIFICACION_EVENTOS,
  type InformePendientePayload,
} from '../aviso/notificacion/notificacion.events';
import { InformeVocacional } from './informe_vocacional/entities/informe_vocacional.entity';
import { EstadoInformeVocacional } from './informe_vocacional/enums/estado-informe-vocacional.enum';
import { Materia } from '../estructura/materia/entities/materia.entity';
import { Asocia } from './asocia/entities/asocia.entity';
import { Carrera } from './carrera/entities/carrera.entity';
import { Dimension } from './dimension/entities/dimension.entity';
import { GuardarRespuestasOrientacionDto } from './dto/orientacion-estudiante.dto';
import {
  catalogoOrientacionEstudiante,
  mapaNombresCarrera,
  mapaNombresMateria,
  misRespuestasOrientacionEstudiante,
  resultadosOrientacionEstudiante,
} from './dto/orientacion-estudiante-publico';
import { Otorga } from './otorga/entities/otorga.entity';
import { Pregunta } from './pregunta/entities/pregunta.entity';
import { Respuesta } from './respuesta/entities/respuesta.entity';
import { Test } from './test/entities/test.entity';
import {
  esValorLikertValido,
  progresoPorTest,
  puntajesPorCarrera,
  puntajesPorDimension,
  puntajesPorMateria,
} from './utils/orientacion-calculo.util';

const RELACIONES_CATALOGO = {
  dimensiones: true,
} as const;

@Injectable()
export class OrientacionEstudianteService {
  constructor(
    @InjectRepository(Test)
    private readonly testRepo: Repository<Test>,
    @InjectRepository(Pregunta)
    private readonly preguntaRepo: Repository<Pregunta>,
    @InjectRepository(Respuesta)
    private readonly respuestaRepo: Repository<Respuesta>,
    @InjectRepository(Dimension)
    private readonly dimensionRepo: Repository<Dimension>,
    @InjectRepository(Otorga)
    private readonly otorgaRepo: Repository<Otorga>,
    @InjectRepository(Asocia)
    private readonly asociaRepo: Repository<Asocia>,
    @InjectRepository(Materia)
    private readonly materiaRepo: Repository<Materia>,
    @InjectRepository(Carrera)
    private readonly carreraRepo: Repository<Carrera>,
    @InjectRepository(InformeVocacional)
    private readonly informeRepo: Repository<InformeVocacional>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private async informeRecienteGestion(
    idUsuario: number,
    gestion: number,
  ): Promise<InformeVocacional | undefined> {
    const informes = await this.informeRepo.find({
      where: { idUsuarioEstudiante: idUsuario },
      order: { idInforme: 'DESC' },
    });
    return informes.find((i) => String(i.fecha).startsWith(`${gestion}-`));
  }

  async estadoOrientacion(idUsuario: number) {
    const gestion = anioActualEnZonaLaPaz();
    const informe = await this.informeRecienteGestion(idUsuario, gestion);
    if (!informe) {
      return { finalizado: false, puedeRepetir: false };
    }
    if (
      informe.estado === EstadoInformeVocacional.EN_REVISION ||
      informe.estado === EstadoInformeVocacional.APROBADO
    ) {
      return {
        finalizado: true,
        idInforme: informe.idInforme,
        estadoInforme: informe.estado,
        puedeRepetir: false,
      };
    }
    if (informe.estado === EstadoInformeVocacional.RECHAZADO) {
      return {
        finalizado: false,
        idInforme: informe.idInforme,
        estadoInforme: informe.estado,
        puedeRepetir: true,
      };
    }
    return {
      finalizado: false,
      idInforme: informe.idInforme,
      estadoInforme: informe.estado,
      puedeRepetir: false,
    };
  }

  async finalizarTest(idUsuario: number) {
    return this.dataSource.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock($1)', [idUsuario]);

      const gestion = anioActualEnZonaLaPaz();
      const informeRepo = manager.getRepository(InformeVocacional);
      const informes = await informeRepo.find({
        where: { idUsuarioEstudiante: idUsuario },
        order: { idInforme: 'DESC' },
      });
      const reciente = informes.find((i) =>
        String(i.fecha).startsWith(`${gestion}-`),
      );
      if (
        reciente &&
        (reciente.estado === EstadoInformeVocacional.EN_REVISION ||
          reciente.estado === EstadoInformeVocacional.APROBADO)
      ) {
        throw new ConflictException(
          'El test de orientación ya fue finalizado en la gestión vigente',
        );
      }
      const preguntasActivas = await manager.getRepository(Pregunta).find({
        where: { activa: true },
        select: ['idPregunta'],
      });
      const respuestas = await manager.getRepository(Respuesta).find({
        where: { idUsuarioEstudiante: idUsuario },
        select: ['idPregunta'],
      });
      const respondidas = new Set(respuestas.map((r) => r.idPregunta));
      const faltantes = preguntasActivas.filter(
        (p) => !respondidas.has(p.idPregunta),
      );
      if (faltantes.length > 0) {
        throw new ConflictException(
          'Debe responder todas las preguntas activas antes de finalizar',
        );
      }
      const resultados = await this.resultados(idUsuario);
      const informe = await informeRepo.save(
        informeRepo.create({
          fecha: fechaCadenaHoyEnZonaLaPaz(),
          estado: EstadoInformeVocacional.EN_REVISION,
          resultados: JSON.stringify(resultados),
          contenido: 'Informe vocacional en elaboración',
          urlPdf: null,
          idUsuarioEstudiante: idUsuario,
          idUsuarioPsicologo: null,
          fechaAprobacion: null,
        }),
      );
      this.eventEmitter.emit(NOTIFICACION_EVENTOS.INFORME_PENDIENTE, {
        idInforme: informe.idInforme,
      } satisfies InformePendientePayload);
      return this.estadoOrientacion(idUsuario);
    });
  }

  async catalogo() {
    const tests = await this.testRepo.find({
      relations: RELACIONES_CATALOGO,
    });
    const preguntasActivas = await this.preguntaRepo.find({
      where: { activa: true },
      order: { idDimension: 'ASC', orden: 'ASC' },
    });
    const preguntasPorDimension = new Map<number, Pregunta[]>();
    for (const p of preguntasActivas) {
      const lista = preguntasPorDimension.get(p.idDimension) ?? [];
      lista.push(p);
      preguntasPorDimension.set(p.idDimension, lista);
    }
    return catalogoOrientacionEstudiante(tests, preguntasPorDimension);
  }

  async misRespuestas(idUsuario: number) {
    const registros = await this.respuestaRepo.find({
      where: { idUsuarioEstudiante: idUsuario },
      select: ['idPregunta', 'valor'],
    });
    return misRespuestasOrientacionEstudiante(registros);
  }

  async guardarRespuestas(
    idUsuario: number,
    dto: GuardarRespuestasOrientacionDto,
  ) {
    const estado = await this.estadoOrientacion(idUsuario);
    if (estado.finalizado) {
      throw new ConflictException(
        'El test de orientación ya fue finalizado en la gestión vigente',
      );
    }
    const fecha = dto.fecha ?? fechaCadenaHoyEnZonaLaPaz();
    const idsPregunta = [...new Set(dto.items.map((i) => i.idPregunta))];
    if (idsPregunta.length !== dto.items.length) {
      throw new BadRequestException(
        'No se permiten preguntas duplicadas en el mismo lote',
      );
    }

    const preguntas = await this.preguntaRepo.find({
      where: { idPregunta: In(idsPregunta) },
    });
    const preguntaPorId = new Map(preguntas.map((p) => [p.idPregunta, p]));

    for (const item of dto.items) {
      if (!esValorLikertValido(item.valor)) {
        throw new BadRequestException(
          `Valor inválido para la pregunta ${item.idPregunta}`,
        );
      }
      const pregunta = preguntaPorId.get(item.idPregunta);
      if (!pregunta) {
        throw new NotFoundException(
          `Pregunta ${item.idPregunta} no encontrada`,
        );
      }
      if (!pregunta.activa) {
        throw new BadRequestException(
          `La pregunta ${item.idPregunta} no está disponible`,
        );
      }
    }

    await this.dataSource.transaction(async (manager) => {
      const respuestaRepo = manager.getRepository(Respuesta);
      for (const item of dto.items) {
        const existente = await respuestaRepo.findOne({
          where: {
            idPregunta: item.idPregunta,
            idUsuarioEstudiante: idUsuario,
          },
        });
        if (existente) {
          existente.valor = item.valor;
          existente.fecha = fecha;
          await respuestaRepo.save(existente);
        } else {
          await respuestaRepo.save(
            respuestaRepo.create({
              valor: item.valor,
              fecha,
              texto: null,
              idPregunta: item.idPregunta,
              idUsuarioEstudiante: idUsuario,
            }),
          );
        }
      }
    });

    return this.misRespuestas(idUsuario);
  }

  async resultados(idUsuario: number) {
    const [preguntasActivas, respuestas, dimensiones, otorgas, asocias] =
      await Promise.all([
        this.preguntaRepo.find({ where: { activa: true } }),
        this.respuestaRepo.find({
          where: { idUsuarioEstudiante: idUsuario },
          select: ['idPregunta', 'valor'],
        }),
        this.dimensionRepo.find({ relations: { test: true } }),
        this.otorgaRepo.find(),
        this.asociaRepo.find(),
      ]);

    const dimensionPorId = new Map(dimensiones.map((d) => [d.idDimension, d]));
    const idTestPorDimension = new Map(
      dimensiones.map((d) => [d.idDimension, d.idTest]),
    );
    const nombreTestPorId = new Map(
      dimensiones.filter((d) => d.test).map((d) => [d.idTest, d.test.nombre]),
    );

    const preguntasCalculo = preguntasActivas.map((p) => ({
      idPregunta: p.idPregunta,
      idDimension: p.idDimension,
      esInvertida: p.esInvertida,
      activa: p.activa,
    }));

    const puntajesDim = puntajesPorDimension(preguntasCalculo, respuestas);

    const dimensionesDto = puntajesDim.map((pd) => {
      const dim = dimensionPorId.get(pd.idDimension);
      const idTest = dim?.idTest ?? idTestPorDimension.get(pd.idDimension)!;
      return {
        ...pd,
        codigo: dim?.codigo ?? '',
        nombre: dim?.nombre ?? '',
        idTest,
        nombreTest: nombreTestPorId.get(idTest) ?? '',
      };
    });

    const materiasPuntaje = puntajesPorMateria(
      puntajesDim,
      otorgas.map((o) => ({
        idDimension: o.idDimension,
        idMateria: o.idMateria,
        peso: o.peso,
      })),
    );

    const carrerasPuntaje = puntajesPorCarrera(
      puntajesDim,
      asocias.map((a) => ({
        idDimension: a.idDimension,
        idCarrera: a.idCarrera,
        peso: a.peso,
      })),
    );

    const idsMateria = materiasPuntaje.map((m) => m.id);
    const idsCarrera = carrerasPuntaje.map((c) => c.id);

    const [materias, carreras, tests] = await Promise.all([
      idsMateria.length
        ? this.materiaRepo.find({ where: { idMateria: In(idsMateria) } })
        : Promise.resolve([] as Materia[]),
      idsCarrera.length
        ? this.carreraRepo.find({ where: { idCarrera: In(idsCarrera) } })
        : Promise.resolve([] as Carrera[]),
      this.testRepo.find(),
    ]);

    const nombresMateria = mapaNombresMateria(materias);
    const nombresCarrera = mapaNombresCarrera(carreras);
    const nombreTestMap = new Map(tests.map((t) => [t.idTest, t.nombre]));

    const progreso = progresoPorTest(
      preguntasCalculo,
      respuestas,
      idTestPorDimension,
    ).map((p) => ({
      ...p,
      nombreTest: nombreTestMap.get(p.idTest) ?? '',
    }));

    return resultadosOrientacionEstudiante({
      dimensiones: dimensionesDto,
      materias: materiasPuntaje.map((m) => ({
        idMateria: m.id,
        puntaje: m.puntaje,
        nombre: nombresMateria.get(m.id)?.nombre ?? '',
      })),
      carreras: carrerasPuntaje.map((c) => ({
        idCarrera: c.id,
        puntaje: c.puntaje,
        nombre: nombresCarrera.get(c.id)?.nombre ?? '',
        descripcion: nombresCarrera.get(c.id)?.descripcion ?? null,
      })),
      progreso,
    });
  }
}
