import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  docenteNombreTutor,
  type BloqueHorarioTutor,
} from '../../asignacion/dicta/dto/dicta-tutor-publico';
import { Asesora } from '../../asignacion/asesora/entities/asesora.entity';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { DictaService } from '../../asignacion/dicta/dicta.service';
import { Comunicado } from '../../aviso/comunicado/entities/comunicado.entity';
import { EvaluacionService } from '../../calificacion/evaluacion/evaluacion.service';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
  fechaCadenaHoyEnZonaLaPaz,
} from '../../common/utils/fecha-la-paz.util';
import { buscarInscripcionVigente } from '../../common/utils/inscripcion-vigente.util';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import {
  filtrarRegistrosEnRango,
  mapRegistrosAsistenciaNormalizados,
  periodoGestionDesdeTrimestres,
  resumenesAsistenciaPorTrimestre,
} from '../../comunicacion/asistencia/utils/asistencia-gestion.util';
import { calcularResumenAsistencia } from '../../comunicacion/asistencia/utils/asistencia-resumen.util';
import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { EstadoCitacion } from '../../comunicacion/citacion/enums/estado-citacion.enum';
import { Observacion } from '../../comunicacion/observacion/entities/observacion.entity';
import { TipoObservacion } from '../../comunicacion/observacion/enums/tipo-observacion.enum';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import type {
  AsistenciaTrimestreHijoTutor,
  PanelInicioTutorPublico,
  RendimientoMesHijoTutor,
  RendimientoTrimestreHijoTutor,
} from './dto/supervisa-panel-inicio-tutor-publico';
import {
  ResumenDashboardTutorPublico,
  ResumenAsistenciaTutor,
  TrimestreVigenteTutor,
} from './dto/supervisa-resumen-tutor-publico';
import {
  cursoDesdeInscripcion,
  type EstudianteSupervisadoPublico,
} from './dto/supervisa-publico';
import { SupervisaService } from './supervisa.service';

const RELACIONES_INSCRIPCION_CURSO = {
  paralelo: { grado: { nivel: true } },
} as const;

@Injectable()
export class SupervisaTutorDashboardService {
  constructor(
    private readonly supervisaService: SupervisaService,
    private readonly dictaService: DictaService,
    private readonly evaluacionService: EvaluacionService,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Asistencia)
    private readonly asistenciaRepo: Repository<Asistencia>,
    @InjectRepository(Alerta)
    private readonly alertaRepo: Repository<Alerta>,
    @InjectRepository(Citacion)
    private readonly citacionRepo: Repository<Citacion>,
    @InjectRepository(Observacion)
    private readonly observacionRepo: Repository<Observacion>,
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    @InjectRepository(Comunicado)
    private readonly comunicadoRepo: Repository<Comunicado>,
    @InjectRepository(Asesora)
    private readonly asesoraRepo: Repository<Asesora>,
  ) {}

  async panelInicioTutor(idTutor: number): Promise<PanelInicioTutorPublico> {
    const anioVigente = anioActualEnZonaLaPaz();
    const trimestresGestion = await this.listarTrimestresGestion(anioVigente);
    const trimestreVigente = await this.resolverTrimestreVigente(
      anioVigente,
      trimestresGestion,
    );
    const estudiantes = await this.supervisaService.estudiantesDeTutor(idTutor);
    const hijos = await Promise.all(
      estudiantes.map((est) =>
        this.estadisticasHijoPanelInicio(
          est,
          anioVigente,
          trimestreVigente,
          trimestresGestion,
        ),
      ),
    );
    return {
      gestionActual: anioVigente,
      trimestreVigente,
      trimestresGestion,
      hijos,
    };
  }

  async resumenDashboard(
    idTutor: number,
    idEstudiante: number,
  ): Promise<ResumenDashboardTutorPublico> {
    await this.supervisaService.assertTutorSupervisa(idTutor, idEstudiante);
    return this.resumenParaEstudiante(idEstudiante);
  }

  async resumenParaEstudiante(
    idEstudiante: number,
  ): Promise<ResumenDashboardTutorPublico> {
    const anioVigente = anioActualEnZonaLaPaz();
    const inscripcion = await buscarInscripcionVigente(
      this.inscripcionRepo,
      idEstudiante,
      RELACIONES_INSCRIPCION_CURSO,
    );
    const curso = inscripcion ? cursoDesdeInscripcion(inscripcion) : null;
    const horario =
      await this.dictaService.horarioTutorPorEstudiante(idEstudiante);
    const horarioHoy = this.dictaService.filtrarBloquesDiaActual(
      horario.bloques,
    );

    if (!inscripcion) {
      return {
        curso: null,
        trimestreVigente: null,
        promedioGeneral: null,
        resumenAsistencia: this.resumenAsistenciaVacio(),
        alertasActivas: [],
        proximaCitacion: null,
        ultimaObservacion: null,
        horarioHoy: [],
      };
    }

    const trimestresGestion = await this.listarTrimestresGestion(anioVigente);
    const trimestreVigente = await this.resolverTrimestreVigente(
      anioVigente,
      trimestresGestion,
    );
    const promedioGeneral =
      trimestreVigente != null
        ? await this.evaluacionService.promedioGeneralInscripcionTrimestre(
            inscripcion.idInscripcion,
            inscripcion.idGrado,
            inscripcion.idParalelo,
            trimestreVigente.idTrimestre,
          )
        : null;

    return {
      curso,
      trimestreVigente,
      promedioGeneral,
      resumenAsistencia: (
        await this.calcularAsistenciaGestionHijo(
          idEstudiante,
          anioVigente,
          trimestresGestion,
        )
      ).resumenAsistencia,
      alertasActivas: await this.listarAlertasActivas(
        inscripcion.idInscripcion,
        anioVigente,
      ),
      proximaCitacion: await this.buscarProximaCitacion(
        inscripcion.idInscripcion,
      ),
      ultimaObservacion: await this.buscarUltimaObservacion(
        idEstudiante,
        anioVigente,
      ),
      horarioHoy,
    };
  }

  private async estadisticasHijoPanelInicio(
    estudiante: EstudianteSupervisadoPublico,
    anioVigente: number,
    trimestreVigente: TrimestreVigenteTutor | null,
    trimestresGestion: TrimestreVigenteTutor[],
  ) {
    const idEstudiante = estudiante.idEstudiante;
    const inscripcion = await buscarInscripcionVigente(
      this.inscripcionRepo,
      idEstudiante,
      RELACIONES_INSCRIPCION_CURSO,
    );
    let promedioGeneral: number | null = null;
    let rendimientoPorTrimestre: RendimientoTrimestreHijoTutor[] =
      trimestresGestion.map((tri) => ({
        idTrimestre: tri.idTrimestre,
        numero: tri.numero,
        estado: tri.estado,
        promedioGeneral: null,
        materiasEvaluadas: 0,
      }));
    let rendimientoPorMes: RendimientoMesHijoTutor[] = [];
    let asistenciaPorTrimestre: AsistenciaTrimestreHijoTutor[] =
      trimestresGestion.map((tri) => ({
        idTrimestre: tri.idTrimestre,
        numero: tri.numero,
        estado: tri.estado,
        presentes: 0,
        atrasos: 0,
        faltas: 0,
        permisos: 0,
        total: 0,
        porcentajeAsistencia: 0,
      }));
    let resumenAsistencia = this.resumenAsistenciaVacio();
    let promedioGestionAcumulado: number | null = null;
    let citacionesPendientes = 0;
    let alertasActivas = 0;

    let docenteAsesor: BloqueHorarioTutor['docente'] | null = null;
    if (estudiante.curso) {
      docenteAsesor = await this.resolverDocenteAsesorCurso(
        estudiante.curso.idGrado,
        estudiante.curso.idParalelo,
        anioVigente,
      );
    }

    if (inscripcion) {
      rendimientoPorTrimestre = await this.calcularRendimientoPorTrimestre(
        inscripcion.idInscripcion,
        inscripcion.idGrado,
        inscripcion.idParalelo,
        trimestresGestion,
      );
      if (trimestresGestion.length > 0) {
        const fechaIni = trimestresGestion[0].fechaIni;
        const fechaFin =
          trimestresGestion[trimestresGestion.length - 1].fechaFin;
        rendimientoPorMes =
          await this.evaluacionService.promediosMensualesInscripcionEnRango(
            inscripcion.idInscripcion,
            fechaIni,
            fechaFin,
          );
      }
      promedioGestionAcumulado = this.promedioGestionDesdeTrimestres(
        rendimientoPorTrimestre,
      );
      if (trimestreVigente != null) {
        const vigente = rendimientoPorTrimestre.find(
          (item) => item.idTrimestre === trimestreVigente.idTrimestre,
        );
        promedioGeneral = vigente?.promedioGeneral ?? null;
      }
      citacionesPendientes = await this.contarCitacionesPendientes(
        inscripcion.idInscripcion,
      );
      alertasActivas = (
        await this.listarAlertasActivas(inscripcion.idInscripcion, anioVigente)
      ).length;
    }

    const asistenciaGestion = await this.calcularAsistenciaGestionHijo(
      idEstudiante,
      anioVigente,
      trimestresGestion,
    );
    resumenAsistencia = asistenciaGestion.resumenAsistencia;
    asistenciaPorTrimestre = asistenciaGestion.asistenciaPorTrimestre;

    return {
      idEstudiante,
      nombre: estudiante.nombre,
      paterno: estudiante.paterno,
      materno: estudiante.materno,
      parentesco: estudiante.parentesco,
      esPrincipal: estudiante.esPrincipal,
      curso: estudiante.curso,
      docenteAsesor,
      promedioGeneral,
      promedioGestionAcumulado,
      rendimientoPorTrimestre,
      rendimientoPorMes,
      resumenAsistencia,
      asistenciaPorTrimestre,
      observaciones: await this.contarObservacionesGestion(
        idEstudiante,
        anioVigente,
      ),
      comunicados: await this.contarComunicadosGestion(
        idEstudiante,
        anioVigente,
      ),
      citacionesPendientes,
      alertasActivas,
    };
  }

  private async resolverDocenteAsesorCurso(
    idGrado: number,
    idParalelo: number,
    anioVigente: number,
  ): Promise<BloqueHorarioTutor['docente'] | null> {
    const asignaciones = await this.asesoraRepo.find({
      where: { idGrado, idParalelo },
      relations: { docente: { usuario: true } },
      order: { fecha: 'DESC', idUsuarioDocente: 'ASC' },
    });
    const vigente = asignaciones.find(
      (item) => anioDeCadenaFecha(item.fecha) === anioVigente,
    );
    if (!vigente?.docente) {
      return null;
    }
    return docenteNombreTutor(vigente.docente);
  }

  private async contarObservacionesGestion(
    idEstudiante: number,
    anioVigente: number,
  ) {
    const registros = await this.observacionRepo.find({
      where: { idUsuarioEstudiante: idEstudiante },
    });
    const deGestion = registros.filter(
      (item) => anioDeCadenaFecha(item.fecha) === anioVigente,
    );
    let felicitaciones = 0;
    let leves = 0;
    let graves = 0;
    for (const item of deGestion) {
      if (item.tipo === TipoObservacion.FELICITACION) felicitaciones += 1;
      else if (item.tipo === TipoObservacion.LEVE) leves += 1;
      else if (item.tipo === TipoObservacion.GRAVE) graves += 1;
    }
    return {
      total: deGestion.length,
      felicitaciones,
      leves,
      graves,
    };
  }

  private async contarComunicadosGestion(
    idEstudiante: number,
    anioVigente: number,
  ): Promise<number> {
    const inscripcion = await buscarInscripcionVigente(
      this.inscripcionRepo,
      idEstudiante,
    );
    if (!inscripcion) {
      return 0;
    }
    const dictaRegistros = await this.dictaRepo.find({
      where: {
        idGrado: inscripcion.idGrado,
        idParalelo: inscripcion.idParalelo,
      },
    });
    const materiasDicta = new Set<number>();
    for (const registro of dictaRegistros) {
      if (anioDeCadenaFecha(registro.fecha) === anioVigente) {
        materiasDicta.add(registro.idMateria);
      }
    }
    if (!materiasDicta.size) {
      return 0;
    }
    const comunicados = await this.comunicadoRepo.find({
      where: {
        idGrado: inscripcion.idGrado,
        idParalelo: inscripcion.idParalelo,
      },
    });
    return comunicados.filter(
      (item) =>
        anioDeCadenaFecha(item.fechaEvento) === anioVigente &&
        materiasDicta.has(item.idMateria),
    ).length;
  }

  private async contarCitacionesPendientes(
    idInscripcion: number,
  ): Promise<number> {
    const hoy = fechaCadenaHoyEnZonaLaPaz();
    const citaciones = await this.citacionRepo.find({
      where: {
        idInscripcion,
        estado: EstadoCitacion.PROGRAMADA,
      },
    });
    return citaciones.filter((item) => item.fechaCita >= hoy).length;
  }

  private resumenAsistenciaVacio(): ResumenAsistenciaTutor {
    return {
      presentes: 0,
      atrasos: 0,
      faltas: 0,
      permisos: 0,
      total: 0,
      porcentajeAsistencia: 0,
    };
  }

  private async calcularAsistenciaGestionHijo(
    idEstudiante: number,
    anioVigente: number,
    trimestresGestion: TrimestreVigenteTutor[],
  ): Promise<{
    resumenAsistencia: ResumenAsistenciaTutor;
    asistenciaPorTrimestre: AsistenciaTrimestreHijoTutor[];
  }> {
    const registros = await this.asistenciaRepo.find({
      where: { idUsuarioEstudiante: idEstudiante },
    });
    const normalizados = mapRegistrosAsistenciaNormalizados(registros);
    const periodo = periodoGestionDesdeTrimestres(trimestresGestion);
    const delPeriodo = periodo
      ? filtrarRegistrosEnRango(
          normalizados,
          periodo.fechaIni,
          periodo.fechaFin,
        )
      : normalizados.filter(
          (item) => anioDeCadenaFecha(item.fecha) === anioVigente,
        );
    const resumenAsistencia = calcularResumenAsistencia(delPeriodo);
    const porTri = resumenesAsistenciaPorTrimestre(
      delPeriodo,
      trimestresGestion,
    );
    const asistenciaPorTrimestre: AsistenciaTrimestreHijoTutor[] = porTri.map(
      (item) => ({
        idTrimestre: item.idTrimestre,
        numero: item.numero,
        estado: item.estado ?? false,
        presentes: item.presentes,
        atrasos: item.atrasos,
        faltas: item.faltas,
        permisos: item.permisos,
        total: item.total,
        porcentajeAsistencia: item.porcentajeAsistencia,
      }),
    );
    return { resumenAsistencia, asistenciaPorTrimestre };
  }

  private async listarTrimestresGestion(
    anioVigente: number,
  ): Promise<TrimestreVigenteTutor[]> {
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

  private async calcularRendimientoPorTrimestre(
    idInscripcion: number,
    idGrado: number,
    idParalelo: number,
    trimestresGestion: TrimestreVigenteTutor[],
  ): Promise<RendimientoTrimestreHijoTutor[]> {
    return Promise.all(
      trimestresGestion.map(async (tri) => {
        const resumen =
          await this.evaluacionService.resumenNotasInscripcionTrimestre(
            idInscripcion,
            idGrado,
            idParalelo,
            tri.idTrimestre,
          );
        return {
          idTrimestre: tri.idTrimestre,
          numero: tri.numero,
          estado: tri.estado,
          promedioGeneral: resumen.promedioGeneral,
          materiasEvaluadas: resumen.materiasEvaluadas,
        };
      }),
    );
  }

  private promedioGestionDesdeTrimestres(
    rendimiento: RendimientoTrimestreHijoTutor[],
  ): number | null {
    const notas = rendimiento
      .map((item) => item.promedioGeneral)
      .filter((valor): valor is number => valor != null);
    if (!notas.length) {
      return null;
    }
    return notas.reduce((acc, valor) => acc + valor, 0) / notas.length;
  }

  private async resolverTrimestreVigente(
    anioVigente: number,
    trimestresGestion?: TrimestreVigenteTutor[],
  ) {
    const deGestion =
      trimestresGestion ?? (await this.listarTrimestresGestion(anioVigente));
    if (!deGestion.length) return null;
    const activo = deGestion.find((t) => t.estado);
    const elegido = activo ?? deGestion[deGestion.length - 1];
    return elegido;
  }

  private async listarAlertasActivas(
    idInscripcion: number,
    anioVigente: number,
  ) {
    const alertas = await this.alertaRepo.find({
      where: { idInscripcion, estado: true },
      order: { fecha: 'DESC', idAlerta: 'DESC' },
    });
    return alertas
      .filter((a) => anioDeCadenaFecha(a.fecha) === anioVigente)
      .map((a) => ({
        idAlerta: a.idAlerta,
        nivel: a.nivel,
        fecha: a.fecha,
        motivo: a.motivo,
      }));
  }

  private async buscarProximaCitacion(idInscripcion: number) {
    const hoy = fechaCadenaHoyEnZonaLaPaz();
    const citaciones = await this.citacionRepo.find({
      where: {
        idInscripcion,
        estado: EstadoCitacion.PROGRAMADA,
      },
      relations: { emisor: true },
      order: { fechaCita: 'ASC', idCitacion: 'ASC' },
    });
    const proxima = citaciones.find((c) => c.fechaCita >= hoy);
    if (!proxima) return null;
    return {
      idCitacion: proxima.idCitacion,
      objetivo: proxima.objetivo,
      motivo: proxima.motivo,
      fechaEmision: proxima.fechaEmision,
      fechaCita: proxima.fechaCita,
      estado: proxima.estado,
      docente: proxima.emisor
        ? {
            nombre: proxima.emisor.nombre,
            paterno: proxima.emisor.paterno,
            materno: proxima.emisor.materno ?? '',
          }
        : { nombre: '', paterno: '', materno: '' },
    };
  }

  private async buscarUltimaObservacion(
    idEstudiante: number,
    anioVigente: number,
  ) {
    const observaciones = await this.observacionRepo.find({
      where: { idUsuarioEstudiante: idEstudiante },
      relations: {
        materia: true,
        docente: { usuario: true },
      },
      order: { fecha: 'DESC', idObservacion: 'DESC' },
    });
    const ultima = observaciones.find(
      (o) => anioDeCadenaFecha(o.fecha) === anioVigente,
    );
    if (!ultima) return null;
    return {
      idObservacion: ultima.idObservacion,
      fecha: ultima.fecha,
      tipo: ultima.tipo,
      motivo: ultima.motivo,
      descripcion: ultima.descripcion,
      materia: {
        idMateria: ultima.idMateria,
        nombre: ultima.materia?.nombre ?? '',
      },
      docente: docenteNombreTutor(ultima.docente),
    };
  }
}
