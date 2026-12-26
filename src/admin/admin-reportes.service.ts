import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EvaluacionService } from '../calificacion/evaluacion/evaluacion.service';
import { resolverGestionConsultada } from '../common/utils/gestion.util';
import { anioDeCadenaFecha } from '../common/utils/fecha-la-paz.util';
import { listarInscripcionesParaleloGestion } from '../common/utils/inscripcion-vigente.util';
import { Alerta } from '../comunicacion/alerta/entities/alerta.entity';
import { Asistencia } from '../comunicacion/asistencia/entities/asistencia.entity';
import { EstadoAsistencia } from '../comunicacion/asistencia/enums/estado-asistencia.enum';
import { AccionLog } from '../common/enums/accion-log.enum';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../inscripcion/entities/inscripcion.entity';
import { LogActividad } from '../log-actividad/entities/log-actividad.entity';

@Injectable()
export class AdminReportesService {
  constructor(
    @InjectRepository(Alerta)
    private readonly alertaRepo: Repository<Alerta>,
    @InjectRepository(Asistencia)
    private readonly asistenciaRepo: Repository<Asistencia>,
    @InjectRepository(LogActividad)
    private readonly logRepo: Repository<LogActividad>,
    @InjectRepository(Trimestre)
    private readonly trimestreRepo: Repository<Trimestre>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    private readonly evaluacionService: EvaluacionService,
  ) {}

  async riesgo(gestionParam?: number) {
    const gestion = resolverGestionConsultada(gestionParam);
    const alertas = await this.alertaRepo.find({
      where: { estado: true },
      relations: {
        inscripcion: {
          estudiante: { usuario: true },
          paralelo: { grado: true },
        },
      },
      order: { nivel: 'DESC', fecha: 'DESC' },
      take: 200,
    });
    const porNivel: Record<string, number> = {};
    const items = alertas.map((a) => {
      const key = String(a.nivel);
      porNivel[key] = (porNivel[key] ?? 0) + 1;
      const u = a.inscripcion?.estudiante?.usuario;
      const grado = a.inscripcion?.paralelo?.grado?.nombre;
      const paralelo = a.inscripcion?.paralelo?.nombre;
      return {
        idAlerta: a.idAlerta,
        nivel: a.nivel,
        fecha: a.fecha,
        motivo: a.motivo,
        idInscripcion: a.idInscripcion,
        estudiante: u
          ? [u.paterno, u.materno, u.nombre].filter(Boolean).join(' ').trim()
          : null,
        curso:
          grado && paralelo
            ? `${grado} ${paralelo}`
            : (grado ?? paralelo ?? null),
      };
    });
    return {
      gestion,
      total: items.length,
      porNivel,
      items,
    };
  }

  async asistenciaResumen(gestionParam?: number) {
    const gestion = resolverGestionConsultada(gestionParam);
    const desde = `${gestion}-01-01`;
    const hasta = `${gestion}-12-31`;
    const registros = await this.asistenciaRepo
      .createQueryBuilder('a')
      .where('a.fecha >= :desde AND a.fecha <= :hasta', { desde, hasta })
      .andWhere('a.id_materia IS NULL')
      .getMany();

    const porEstado: Record<string, number> = {
      [EstadoAsistencia.PRESENTE]: 0,
      [EstadoAsistencia.FALTA]: 0,
      [EstadoAsistencia.ATRASO]: 0,
    };
    for (const r of registros) {
      porEstado[r.estado] = (porEstado[r.estado] ?? 0) + 1;
    }
    const totalRegistros = registros.length;
    const presentes = porEstado[EstadoAsistencia.PRESENTE] ?? 0;
    const porcentajeAsistencia =
      totalRegistros > 0
        ? Math.round((presentes / totalRegistros) * 1000) / 10
        : null;

    return {
      gestion,
      totalRegistros,
      porEstado,
      porcentajeAsistencia,
      alcance: 'ingreso',
    };
  }

  async indicadoresProyecto(gestionParam?: number) {
    const gestion = resolverGestionConsultada(gestionParam);
    const logins = await this.logRepo.count({
      where: { accion: AccionLog.LOGIN },
    });
    return { gestion, accesosRegistrados: logins };
  }

  async rendimientoSerie(
    idGrado: number,
    idParalelo: number,
    gestionParam?: number,
  ) {
    const gestion = resolverGestionConsultada(gestionParam);
    const trimestres = (
      await this.trimestreRepo.find({ order: { numero: 'ASC' } })
    ).filter((t) => anioDeCadenaFecha(t.fechaIni) === gestion);

    const inscripciones = await listarInscripcionesParaleloGestion(
      this.inscripcionRepo,
      idGrado,
      idParalelo,
      gestion,
    );

    const puntos: { trimestre: number; promedio: number | null }[] = [];
    for (const t of trimestres) {
      let suma = 0;
      let n = 0;
      for (const ins of inscripciones) {
        const detalle =
          await this.evaluacionService.detalleNotasTrimestreInscripcion(
            ins.idInscripcion,
            idGrado,
            idParalelo,
            t.idTrimestre,
          );
        if (detalle.promedioGeneral != null) {
          suma += detalle.promedioGeneral;
          n += 1;
        }
      }
      puntos.push({
        trimestre: t.numero,
        promedio: n > 0 ? Math.round((suma / n) * 10) / 10 : null,
      });
    }

    return { gestion, idGrado, idParalelo, puntos };
  }

  async rendimientoCurso(
    idGrado: number,
    idParalelo: number,
    idTrimestre: number,
    gestionParam?: number,
  ) {
    const gestion = resolverGestionConsultada(gestionParam);
    const inscripciones = await listarInscripcionesParaleloGestion(
      this.inscripcionRepo,
      idGrado,
      idParalelo,
      gestion,
    );
    let suma = 0;
    let n = 0;
    for (const ins of inscripciones) {
      const detalle =
        await this.evaluacionService.detalleNotasTrimestreInscripcion(
          ins.idInscripcion,
          idGrado,
          idParalelo,
          idTrimestre,
        );
      if (detalle.promedioGeneral != null) {
        suma += detalle.promedioGeneral;
        n += 1;
      }
    }
    return {
      gestion,
      idGrado,
      idParalelo,
      idTrimestre,
      promedioCurso: n > 0 ? Math.round((suma / n) * 10) / 10 : null,
      estudiantesConNota: n,
      totalEstudiantes: inscripciones.length,
    };
  }
}
