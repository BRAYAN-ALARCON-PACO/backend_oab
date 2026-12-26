import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { TipoNotificacion } from './enums/tipo-notificacion.enum';
import { DestinatariosService } from './destinatarios.service';
import {
  NOTIFICACION_EVENTOS,
  type AlertaGeneradaPayload,
  type AsistenciaFaltaPayload,
  type CitacionProgramadaPayload,
  type ComunicadoPublicadoPayload,
  type InformeAprobadoPayload,
  type InformePendientePayload,
  type InformeRechazadoPayload,
  type PermisoResueltoPayload,
  type PermisoSolicitadoPayload,
} from './notificacion.events';
import { NotificacionService } from './notificacion.service';

@Injectable()
export class NotificacionListener {
  private readonly logger = new Logger(NotificacionListener.name);

  constructor(
    private readonly destinatarios: DestinatariosService,
    private readonly notificacionService: NotificacionService,
  ) {}

  @OnEvent(NOTIFICACION_EVENTOS.ALERTA_GENERADA)
  async onAlertaGenerada(payload: AlertaGeneradaPayload) {
    try {
      const ids = await this.destinatarios.destinatariosAlerta(
        payload.idInscripcion,
      );
      const nombre =
        (await this.destinatarios.nombreEstudiantePorInscripcion(
          payload.idInscripcion,
        )) ?? 'estudiante';
      await this.notificacionService.notificar(ids, {
        tipo: TipoNotificacion.ALERTA,
        titulo: `Alerta de seguimiento: ${nombre}`,
        mensaje: payload.motivo.slice(0, 2000),
        idReferencia: payload.idAlerta,
        dedupePorDia: true,
      });
    } catch (err) {
      this.logger.warn(`onAlertaGenerada: ${err}`);
    }
  }

  @OnEvent(NOTIFICACION_EVENTOS.CITACION_PROGRAMADA)
  async onCitacionProgramada(payload: CitacionProgramadaPayload) {
    try {
      const ids = await this.destinatarios.destinatariosCitacion(
        payload.idInscripcion,
        payload.idUsuarioEmisor,
      );
      const nombre =
        (await this.destinatarios.nombreEstudiantePorInscripcion(
          payload.idInscripcion,
        )) ?? 'estudiante';
      const titulo = payload.reprogramada
        ? `Citación reprogramada: ${nombre}`
        : `Nueva citación: ${nombre}`;
      await this.notificacionService.notificar(ids, {
        tipo: TipoNotificacion.CITACION,
        titulo,
        mensaje: `${payload.objetivo}: ${payload.motivo}`.slice(0, 2000),
        idReferencia: payload.idCitacion,
      });
    } catch (err) {
      this.logger.warn(`onCitacionProgramada: ${err}`);
    }
  }

  @OnEvent(NOTIFICACION_EVENTOS.COMUNICADO_PUBLICADO)
  async onComunicadoPublicado(payload: ComunicadoPublicadoPayload) {
    try {
      const ids = await this.destinatarios.destinatariosComunicadoParalelo(
        payload.idGrado,
        payload.idParalelo,
      );
      await this.notificacionService.notificar(ids, {
        tipo: TipoNotificacion.COMUNICADO,
        titulo: payload.titulo,
        mensaje: payload.descripcion.slice(0, 2000),
        idReferencia: payload.idComunicado,
      });
    } catch (err) {
      this.logger.warn(`onComunicadoPublicado: ${err}`);
    }
  }

  @OnEvent(NOTIFICACION_EVENTOS.PERMISO_SOLICITADO)
  async onPermisoSolicitado(payload: PermisoSolicitadoPayload) {
    try {
      const ids = await this.destinatarios.idsUsuariosActivosPorRol(
        NombreRol.ADMINISTRADOR,
      );
      await this.notificacionService.notificar(ids, {
        tipo: TipoNotificacion.PERMISO,
        titulo: 'Nueva solicitud de permiso',
        mensaje: payload.motivo.slice(0, 2000),
        idReferencia: payload.idPermiso,
      });
    } catch (err) {
      this.logger.warn(`onPermisoSolicitado: ${err}`);
    }
  }

  @OnEvent(NOTIFICACION_EVENTOS.PERMISO_RESUELTO)
  async onPermisoResuelto(payload: PermisoResueltoPayload) {
    try {
      const etiqueta = payload.aprobado ? 'aprobado' : 'rechazado';
      const destinos = payload.idsUsuario?.length
        ? payload.idsUsuario
        : [payload.idUsuarioTutor];
      const nombreEst =
        payload.idUsuarioEstudiante != null
          ? await this.destinatarios.nombreEstudiantePorIdUsuario(
              payload.idUsuarioEstudiante,
            )
          : null;
      const titulo = nombreEst
        ? `Permiso ${etiqueta}: ${nombreEst}`
        : `Permiso ${etiqueta}`;
      await this.notificacionService.notificar(destinos, {
        tipo: TipoNotificacion.PERMISO,
        titulo,
        mensaje: payload.motivo.slice(0, 2000),
        idReferencia: payload.idPermiso,
      });
    } catch (err) {
      this.logger.warn(`onPermisoResuelto: ${err}`);
    }
  }

  @OnEvent(NOTIFICACION_EVENTOS.INFORME_PENDIENTE)
  async onInformePendiente(payload: InformePendientePayload) {
    try {
      const ids = await this.destinatarios.idsUsuariosActivosPorRol(
        NombreRol.PSICOLOGO,
      );
      await this.notificacionService.notificar(ids, {
        tipo: TipoNotificacion.INFORME,
        titulo: 'Informe vocacional en revisión',
        mensaje: 'Hay un informe vocacional pendiente de revisión',
        idReferencia: payload.idInforme,
      });
    } catch (err) {
      this.logger.warn(`onInformePendiente: ${err}`);
    }
  }

  @OnEvent(NOTIFICACION_EVENTOS.INFORME_RECHAZADO)
  async onInformeRechazado(payload: InformeRechazadoPayload) {
    try {
      await this.notificacionService.notificar([payload.idUsuarioEstudiante], {
        tipo: TipoNotificacion.INFORME,
        titulo: 'Tu informe fue devuelto',
        mensaje:
          'El psicólogo devolvió tu informe. Puedes volver a responder el test.',
        idReferencia: payload.idInforme,
      });
    } catch (err) {
      this.logger.warn(`onInformeRechazado: ${err}`);
    }
  }

  @OnEvent(NOTIFICACION_EVENTOS.INFORME_APROBADO)
  async onInformeAprobado(payload: InformeAprobadoPayload) {
    try {
      const nombre =
        (await this.destinatarios.nombreEstudiantePorIdUsuario(
          payload.idUsuarioEstudiante,
        )) ?? 'estudiante';
      await this.notificacionService.notificar([payload.idUsuarioEstudiante], {
        tipo: TipoNotificacion.INFORME,
        titulo: `Informe vocacional aprobado: ${nombre}`,
        mensaje: 'Su informe vocacional fue aprobado y ya está disponible',
        idReferencia: payload.idInforme,
      });
    } catch (err) {
      this.logger.warn(`onInformeAprobado: ${err}`);
    }
  }

  @OnEvent(NOTIFICACION_EVENTOS.ASISTENCIA_FALTA)
  async onAsistenciaFalta(payload: AsistenciaFaltaPayload) {
    try {
      const ids = await this.destinatarios.tutoresDeEstudiante(
        payload.idUsuarioEstudiante,
      );
      const nombre =
        (await this.destinatarios.nombreEstudiantePorIdUsuario(
          payload.idUsuarioEstudiante,
        )) ?? 'estudiante';
      await this.notificacionService.notificar(ids, {
        tipo: TipoNotificacion.ASISTENCIA,
        titulo: `Falta registrada: ${nombre}`,
        mensaje: `Se registró una falta el ${payload.fecha}`,
        idReferencia: payload.idUsuarioEstudiante,
        dedupePorDia: true,
      });
    } catch (err) {
      this.logger.warn(`onAsistenciaFalta: ${err}`);
    }
  }
}
