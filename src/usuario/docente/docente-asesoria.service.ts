import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { EvaluacionService } from '../../calificacion/evaluacion/evaluacion.service';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import { EstadoAsistencia } from '../../comunicacion/asistencia/enums/estado-asistencia.enum';
import { Observacion } from '../../comunicacion/observacion/entities/observacion.entity';
import { ConsejoService } from '../../consejo/consejo.service';
import { anioDeCadenaFecha } from '../../common/utils/fecha-la-paz.util';
import { listarInscripcionesParaleloGestion } from '../../common/utils/inscripcion-vigente.util';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Supervisa } from '../supervisa/entities/supervisa.entity';
import { DocenteContextService } from './docente-context.service';

@Injectable()
export class DocenteAsesoriaService {
  constructor(
    private readonly contexto: DocenteContextService,
    private readonly evaluacionService: EvaluacionService,
    private readonly consejoService: ConsejoService,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    @InjectRepository(Supervisa)
    private readonly supervisaRepo: Repository<Supervisa>,
    @InjectRepository(Alerta)
    private readonly alertaRepo: Repository<Alerta>,
    @InjectRepository(Asistencia)
    private readonly asistenciaRepo: Repository<Asistencia>,
    @InjectRepository(Observacion)
    private readonly observacionRepo: Repository<Observacion>,
  ) {}

  async panoramaCurso(
    idUsuarioDocente: number,
    idGrado: number,
    idParalelo: number,
    gestionParam?: number,
  ) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    await this.contexto.assertAsesorCurso(
      idUsuarioDocente,
      idGrado,
      idParalelo,
      gestion,
    );
    const dictas = await this.dictaRepo.find({
      where: { idGrado, idParalelo },
      relations: { materia: true, docente: { usuario: true } },
    });
    const materias = dictas
      .filter((d) => anioDeCadenaFecha(d.fecha) === gestion)
      .map((d) => ({
        idMateria: d.idMateria,
        nombre: d.materia?.nombre ?? '',
        docente: d.docente?.usuario
          ? [d.docente.usuario.nombre, d.docente.usuario.paterno]
              .filter(Boolean)
              .join(' ')
          : '',
      }));

    const inscripciones = await listarInscripcionesParaleloGestion(
      this.inscripcionRepo,
      idGrado,
      idParalelo,
      gestion,
      { estudiante: { usuario: true } },
    );
    const idsIns = inscripciones.map((i) => i.idInscripcion);
    const alertas =
      idsIns.length > 0
        ? await this.alertaRepo.find({
            where: { idInscripcion: In(idsIns), estado: true },
            order: { nivel: 'DESC' },
          })
        : [];

    const estudiantes: {
      idInscripcion: number;
      idUsuarioEstudiante: number;
      nombre: string;
      faltasGestion: number;
      alertasActivas: number;
      tutores: {
        nombre: string;
        telefono: string;
        direccion: string;
        parentesco: string;
        esPrincipal: boolean;
      }[];
    }[] = [];
    for (const ins of inscripciones) {
      const tutores = await this.supervisaRepo.find({
        where: { idUsuarioEstudiante: ins.idUsuarioEstudiante },
        relations: { tutor: { usuario: true } },
      });
      const asistencias = await this.asistenciaRepo.find({
        where: { idUsuarioEstudiante: ins.idUsuarioEstudiante },
      });
      const asistenciasGestion = asistencias.filter(
        (a) => anioDeCadenaFecha(a.fecha) === gestion,
      );
      const faltas = asistenciasGestion.filter(
        (a) => a.estado === EstadoAsistencia.FALTA,
      ).length;
      const usuario = ins.estudiante?.usuario;
      estudiantes.push({
        idInscripcion: ins.idInscripcion,
        idUsuarioEstudiante: ins.idUsuarioEstudiante,
        nombre: usuario
          ? [usuario.nombre, usuario.paterno].filter(Boolean).join(' ')
          : '',
        faltasGestion: faltas,
        alertasActivas: alertas.filter(
          (a) => a.idInscripcion === ins.idInscripcion,
        ).length,
        tutores: tutores.map((t) => ({
          nombre: t.tutor?.usuario
            ? [t.tutor.usuario.nombre, t.tutor.usuario.paterno]
                .filter(Boolean)
                .join(' ')
            : '',
          telefono: t.tutor?.telefono ?? '',
          direccion: t.tutor?.direccion ?? '',
          parentesco: t.parentesco,
          esPrincipal: t.esPrincipal,
        })),
      });
    }

    return {
      gestionConsultada: gestion,
      idGrado,
      idParalelo,
      materias,
      estudiantes,
    };
  }

  async seguimientoRiesgo(
    idUsuarioDocente: number,
    idGrado: number,
    idParalelo: number,
    gestionParam?: number,
  ) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    await this.contexto.assertAsesorCurso(
      idUsuarioDocente,
      idGrado,
      idParalelo,
      gestion,
    );
    const trimestres = await this.contexto.listarTrimestresGestion(gestion);
    const trimestreActivo =
      trimestres.find((t) => t.estado) ?? trimestres.at(-1);
    const inscripciones = await listarInscripcionesParaleloGestion(
      this.inscripcionRepo,
      idGrado,
      idParalelo,
      gestion,
      { estudiante: { usuario: true } },
    );

    const items: {
      idInscripcion: number;
      idUsuarioEstudiante: number;
      nombre: string;
      puntajeRiesgo: number;
      motivos: string[];
    }[] = [];
    for (const ins of inscripciones) {
      let score = 0;
      const motivos: string[] = [];
      const alertas = await this.alertaRepo.find({
        where: { idInscripcion: ins.idInscripcion, estado: true },
      });
      const alertaMax = alertas.reduce((m, a) => Math.max(m, a.nivel), 0);
      if (alertaMax > 0) {
        score += alertaMax * 15;
        motivos.push(`Alerta nivel ${alertaMax}`);
      }
      if (trimestreActivo) {
        const resumen =
          await this.evaluacionService.resumenNotasInscripcionTrimestre(
            ins.idInscripcion,
            idGrado,
            idParalelo,
            trimestreActivo.idTrimestre,
          );
        if (resumen.promedioGeneral != null && resumen.promedioGeneral < 51) {
          score += 25;
          motivos.push(`Promedio trimestre ${resumen.promedioGeneral}`);
        }
      }
      const asistencias = await this.asistenciaRepo.find({
        where: { idUsuarioEstudiante: ins.idUsuarioEstudiante },
      });
      const faltas = asistencias.filter(
        (a) =>
          anioDeCadenaFecha(a.fecha) === gestion &&
          a.estado === EstadoAsistencia.FALTA,
      ).length;
      if (faltas >= 5) {
        score += 20;
        motivos.push(`${faltas} faltas en la gestión`);
      }
      const obs = await this.observacionRepo.find({
        where: { idUsuarioEstudiante: ins.idUsuarioEstudiante },
        order: { fecha: 'DESC' },
        take: 3,
      });
      if (obs.some((o) => anioDeCadenaFecha(o.fecha) === gestion)) {
        score += 10;
        motivos.push('Observaciones recientes');
      }
      if (score === 0) {
        continue;
      }
      const usuario = ins.estudiante?.usuario;
      items.push({
        idInscripcion: ins.idInscripcion,
        idUsuarioEstudiante: ins.idUsuarioEstudiante,
        nombre: usuario
          ? [usuario.nombre, usuario.paterno].filter(Boolean).join(' ')
          : '',
        puntajeRiesgo: score,
        motivos,
      });
    }
    items.sort((a, b) => b.puntajeRiesgo - a.puntajeRiesgo);
    return { gestionConsultada: gestion, items };
  }

  async consejoAsesor(
    idUsuarioDocente: number,
    idGrado: number,
    idParalelo: number,
    gestionParam?: number,
  ) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    await this.contexto.assertAsesorCurso(
      idUsuarioDocente,
      idGrado,
      idParalelo,
      gestion,
    );
    const raw = await this.consejoService.consejoVisibleDocente(
      idUsuarioDocente,
      gestion,
      {
        idGrado,
        idParalelo,
        soloAsesor: true,
      },
    );
    return this.armarConsejoEnriquecido(raw);
  }

  async consejoMaterias(idUsuarioDocente: number, gestionParam?: number) {
    const gestion = this.contexto.resolveGestion(gestionParam);
    const raw = await this.consejoService.consejoVisibleDocente(
      idUsuarioDocente,
      gestion,
    );
    return this.armarConsejoEnriquecido(raw);
  }

  private async armarConsejoEnriquecido(raw: {
    reportes: unknown[];
    detalles: Array<{
      idConsejoReporte: number;
      idInscripcion: number;
      idMateria: number;
      promedioMateria: number;
      materia: { nombre: string } | null;
      estudiante: {
        nombre: string;
        paterno: string;
        materno: string;
      } | null;
      curso: {
        idGrado: number;
        idParalelo: number;
        grado: string;
        paralelo: string;
      } | null;
      docenteMateria?: {
        nombre: string;
        paterno: string;
        materno: string;
      };
    }>;
  }) {
    const tutoresCache = new Map<
      number,
      Awaited<ReturnType<typeof this.tutorPrincipalDeInscripcion>>
    >();
    const casosMap = new Map<
      string,
      {
        idConsejoReporte: number;
        idInscripcion: number;
        estudiante: string;
        curso: (typeof raw.detalles)[0]['curso'];
        tutorPrincipal: Awaited<
          ReturnType<typeof this.tutorPrincipalDeInscripcion>
        >;
        materiasBajas: {
          materia: string;
          promedio: number;
          docente: string;
        }[];
      }
    >();

    for (const det of raw.detalles) {
      const key = `${det.idConsejoReporte}:${det.idInscripcion}`;
      let caso = casosMap.get(key);
      if (!caso) {
        if (!tutoresCache.has(det.idInscripcion)) {
          tutoresCache.set(
            det.idInscripcion,
            await this.tutorPrincipalDeInscripcion(det.idInscripcion),
          );
        }
        const est = det.estudiante;
        caso = {
          idConsejoReporte: det.idConsejoReporte,
          idInscripcion: det.idInscripcion,
          estudiante: est
            ? [est.nombre, est.paterno, est.materno].filter(Boolean).join(' ')
            : '',
          curso: det.curso,
          tutorPrincipal: tutoresCache.get(det.idInscripcion)!,
          materiasBajas: [],
        };
        casosMap.set(key, caso);
      }
      const doc = det.docenteMateria;
      caso.materiasBajas.push({
        materia: det.materia?.nombre ?? 'Materia',
        promedio: det.promedioMateria,
        docente: doc
          ? [doc.nombre, doc.paterno, doc.materno].filter(Boolean).join(' ')
          : '',
      });
    }

    return {
      ...raw,
      casos: [...casosMap.values()],
    };
  }

  private async tutorPrincipalDeInscripcion(idInscripcion: number) {
    const ins = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
    });
    if (!ins) {
      return null;
    }
    const registros = await this.supervisaRepo.find({
      where: { idUsuarioEstudiante: ins.idUsuarioEstudiante },
      relations: { tutor: { usuario: true } },
    });
    const principal =
      registros.find((s) => s.esPrincipal) ?? registros[0] ?? null;
    if (!principal?.tutor?.usuario) {
      return null;
    }
    const u = principal.tutor.usuario;
    return {
      nombre: [u.nombre, u.paterno, u.materno].filter(Boolean).join(' '),
      parentesco: principal.parentesco,
      telefono: principal.tutor.telefono ?? '',
      direccion: principal.tutor.direccion ?? '',
    };
  }
}
