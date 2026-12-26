import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { In, Like, type Repository } from 'typeorm';

import { AppModule } from '../../app.module';
import { Anuncio } from '../../aviso/anuncio/entities/anuncio.entity';
import { Notificacion } from '../../aviso/notificacion/entities/notificacion.entity';
import { TipoNotificacion } from '../../aviso/notificacion/enums/tipo-notificacion.enum';
import { NotificacionService } from '../../aviso/notificacion/notificacion.service';
import { Comunicado } from '../../aviso/comunicado/entities/comunicado.entity';
import { Evaluacion } from '../../calificacion/evaluacion/entities/evaluacion.entity';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { Observacion } from '../../comunicacion/observacion/entities/observacion.entity';
import { Permiso } from '../../comunicacion/permiso/entities/permiso.entity';
import { fechaCadenaHoyEnZonaLaPaz } from '../../common/utils/fecha-la-paz.util';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { InformeVocacional } from '../../orientacion/informe_vocacional/entities/informe_vocacional.entity';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';

const PREFIJO_DEMO = '[DEMO]';
const OFFSETS_DIAS = [0, 0, 1, 2, 3, 6, 10];
const TIPOS = Object.values(TipoNotificacion);

type ReposDemo = {
  inscripcionRepo: Repository<Inscripcion>;
  supervisaRepo: Repository<Supervisa>;
  alertaRepo: Repository<Alerta>;
  citacionRepo: Repository<Citacion>;
  comunicadoRepo: Repository<Comunicado>;
  permisoRepo: Repository<Permiso>;
  informeRepo: Repository<InformeVocacional>;
  asistenciaRepo: Repository<Asistencia>;
  observacionRepo: Repository<Observacion>;
  evaluacionRepo: Repository<Evaluacion>;
  anuncioRepo: Repository<Anuncio>;
};

function restarDiasLaPaz(dias: number): string {
  const hoy = fechaCadenaHoyEnZonaLaPaz();
  const [anio, mes, dia] = hoy.split('-').map((n) => Number(n));
  const fecha = new Date(Date.UTC(anio, mes - 1, dia, 12, 0, 0));
  fecha.setUTCDate(fecha.getUTCDate() - dias);
  return fecha.toISOString().slice(0, 10);
}

async function idsEstudiantesVinculados(
  usuario: Usuario,
  supervisaRepo: Repository<Supervisa>,
): Promise<number[]> {
  if (usuario.estudiante) {
    return [usuario.estudiante.idUsuarioEstudiante];
  }
  if (usuario.tutor) {
    const filas = await supervisaRepo.find({
      where: { idUsuarioTutor: usuario.tutor.idUsuarioTutor },
    });
    return filas.map((f) => f.idUsuarioEstudiante);
  }
  return [];
}

async function primeraInscripcion(
  idsEst: number[],
  inscripcionRepo: Repository<Inscripcion>,
): Promise<Inscripcion | null> {
  if (!idsEst.length) return null;
  return inscripcionRepo.findOne({
    where: { idUsuarioEstudiante: In(idsEst) },
    order: { idInscripcion: 'DESC' },
  });
}

async function idReferenciaDemo(
  tipo: TipoNotificacion,
  usuario: Usuario,
  indice: number,
  repos: ReposDemo,
): Promise<number> {
  const fallback = 1000 + indice;
  const idsEst = await idsEstudiantesVinculados(usuario, repos.supervisaRepo);
  const inscripcion = await primeraInscripcion(idsEst, repos.inscripcionRepo);

  switch (tipo) {
    case TipoNotificacion.ALERTA: {
      if (inscripcion) {
        const alerta = await repos.alertaRepo.findOne({
          where: { idInscripcion: inscripcion.idInscripcion },
          order: { idAlerta: 'DESC' },
        });
        if (alerta) return alerta.idAlerta;
      }
      const cualquiera = await repos.alertaRepo.findOne({
        order: { idAlerta: 'DESC' },
      });
      return cualquiera?.idAlerta ?? fallback;
    }
    case TipoNotificacion.CITACION: {
      if (inscripcion) {
        const cit = await repos.citacionRepo.findOne({
          where: { idInscripcion: inscripcion.idInscripcion },
          order: { idCitacion: 'DESC' },
        });
        if (cit) return cit.idCitacion;
      }
      const cualquiera = await repos.citacionRepo.findOne({
        order: { idCitacion: 'DESC' },
      });
      return cualquiera?.idCitacion ?? fallback;
    }
    case TipoNotificacion.COMUNICADO: {
      const fila = await repos.comunicadoRepo.findOne({
        order: { idComunicado: 'DESC' },
      });
      return fila?.idComunicado ?? fallback;
    }
    case TipoNotificacion.PERMISO: {
      const fila = await repos.permisoRepo.findOne({
        order: { idPermiso: 'DESC' },
      });
      return fila?.idPermiso ?? fallback;
    }
    case TipoNotificacion.INFORME: {
      if (idsEst.length) {
        const informe = await repos.informeRepo.findOne({
          where: { idUsuarioEstudiante: In(idsEst) },
          order: { idInforme: 'DESC' },
        });
        if (informe) return informe.idInforme;
      }
      const cualquiera = await repos.informeRepo.findOne({
        order: { idInforme: 'DESC' },
      });
      return cualquiera?.idInforme ?? fallback;
    }
    case TipoNotificacion.ASISTENCIA: {
      if (idsEst.length) {
        const asist = await repos.asistenciaRepo.findOne({
          where: { idUsuarioEstudiante: In(idsEst) },
          order: { idAsistencia: 'DESC' },
        });
        if (asist) return asist.idAsistencia;
      }
      const cualquiera = await repos.asistenciaRepo.findOne({
        order: { idAsistencia: 'DESC' },
      });
      return cualquiera?.idAsistencia ?? fallback;
    }
    case TipoNotificacion.OBSERVACION: {
      if (idsEst.length) {
        const obs = await repos.observacionRepo.findOne({
          where: { idUsuarioEstudiante: In(idsEst) },
          order: { idObservacion: 'DESC' },
        });
        if (obs) return obs.idObservacion;
      }
      const cualquiera = await repos.observacionRepo.findOne({
        order: { idObservacion: 'DESC' },
      });
      return cualquiera?.idObservacion ?? fallback;
    }
    case TipoNotificacion.CALIFICACION: {
      if (inscripcion) {
        const ev = await repos.evaluacionRepo.findOne({
          where: { idInscripcion: inscripcion.idInscripcion },
          order: { idEvaluacion: 'DESC' },
        });
        if (ev) return ev.idEvaluacion;
      }
      const cualquiera = await repos.evaluacionRepo.findOne({
        order: { idEvaluacion: 'DESC' },
      });
      return cualquiera?.idEvaluacion ?? fallback;
    }
    case TipoNotificacion.ANUNCIO: {
      const fila = await repos.anuncioRepo.findOne({
        order: { idAnuncio: 'DESC' },
      });
      return fila?.idAnuncio ?? fallback;
    }
    case TipoNotificacion.SISTEMA:
    default:
      return fallback;
  }
}

async function main() {
  if (process.env.NODE_ENV === 'production') {
    console.error('notificaciones:demo no está permitido en producción.');
    process.exit(1);
  }

  const username = process.argv[2]?.trim();
  if (!username) {
    console.error('Uso: npm run notificaciones:demo -- <username>');
    process.exit(1);
  }

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    const usuarioRepo = app.get<Repository<Usuario>>(
      getRepositoryToken(Usuario),
    );
    const notifRepo = app.get<Repository<Notificacion>>(
      getRepositoryToken(Notificacion),
    );
    const notificacionService = app.get(NotificacionService);

    const repos: ReposDemo = {
      inscripcionRepo: app.get(getRepositoryToken(Inscripcion)),
      supervisaRepo: app.get(getRepositoryToken(Supervisa)),
      alertaRepo: app.get(getRepositoryToken(Alerta)),
      citacionRepo: app.get(getRepositoryToken(Citacion)),
      comunicadoRepo: app.get(getRepositoryToken(Comunicado)),
      permisoRepo: app.get(getRepositoryToken(Permiso)),
      informeRepo: app.get(getRepositoryToken(InformeVocacional)),
      asistenciaRepo: app.get(getRepositoryToken(Asistencia)),
      observacionRepo: app.get(getRepositoryToken(Observacion)),
      evaluacionRepo: app.get(getRepositoryToken(Evaluacion)),
      anuncioRepo: app.get(getRepositoryToken(Anuncio)),
    };

    const usuario = await usuarioRepo.findOne({
      where: { username },
      relations: { estudiante: true, tutor: true },
    });
    if (!usuario) {
      console.error(`Usuario no encontrado: ${username}`);
      process.exit(1);
    }

    const borradas = await notifRepo.delete({
      idUsuario: usuario.idUsuario,
      titulo: Like(`${PREFIJO_DEMO}%`),
    });
    console.log(
      `Demo anterior eliminada: ${borradas.affected ?? 0} fila(s) para ${username}`,
    );

    let creadas = 0;
    for (let i = 0; i < TIPOS.length; i++) {
      const tipo = TIPOS[i];
      const offset = OFFSETS_DIAS[i % OFFSETS_DIAS.length];
      const fecha = restarDiasLaPaz(offset);
      const esLeida = i % 2 === 1;
      const idReferencia = await idReferenciaDemo(tipo, usuario, i, repos);

      await notificacionService.crear(usuario.idUsuario, {
        tipo,
        titulo: `${PREFIJO_DEMO} ${tipo} (${fecha})`,
        mensaje: `Notificación de prueba para el centro de notificaciones (${tipo}).`,
        idReferencia,
        fecha,
        esLeida,
      });
      creadas += 1;
    }

    console.log(
      `Creadas ${creadas} notificaciones demo para ${username} (id=${usuario.idUsuario}).`,
    );
  } finally {
    await app.close();
  }
}

void main().catch((err) => {
  console.error(err);
  process.exit(1);
});
