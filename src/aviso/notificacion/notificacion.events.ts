export const NOTIFICACION_EVENTOS = {
  ALERTA_GENERADA: 'alerta.generada',
  CITACION_PROGRAMADA: 'citacion.programada',
  COMUNICADO_PUBLICADO: 'comunicado.publicado',
  PERMISO_SOLICITADO: 'permiso.solicitado',
  PERMISO_RESUELTO: 'permiso.resuelto',
  INFORME_PENDIENTE: 'informe.pendiente',
  INFORME_APROBADO: 'informe.aprobado',
  INFORME_RECHAZADO: 'informe.rechazado',
  ASISTENCIA_FALTA: 'asistencia.falta',
} as const;

export type AlertaGeneradaPayload = {
  idAlerta: number;
  idInscripcion: number;
  motivo: string;
};

export type CitacionProgramadaPayload = {
  idCitacion: number;
  idInscripcion: number;
  objetivo: string;
  motivo: string;
  idUsuarioEmisor: number;
  reprogramada: boolean;
};

export type ComunicadoPublicadoPayload = {
  idComunicado: number;
  idGrado: number;
  idParalelo: number;
  titulo: string;
  descripcion: string;
};

export type PermisoSolicitadoPayload = {
  idPermiso: number;
  motivo: string;
};

export type PermisoResueltoPayload = {
  idPermiso: number;
  idUsuarioTutor: number;
  motivo: string;
  aprobado: boolean;
  idsUsuario?: number[];
  idUsuarioEstudiante?: number;
};

export type InformePendientePayload = {
  idInforme: number;
};

export type InformeAprobadoPayload = {
  idInforme: number;
  idUsuarioEstudiante: number;
};

export type InformeRechazadoPayload = {
  idInforme: number;
  idUsuarioEstudiante: number;
};

export type AsistenciaFaltaPayload = {
  idAsistencia: number;
  idUsuarioEstudiante: number;
  fecha: string;
};
