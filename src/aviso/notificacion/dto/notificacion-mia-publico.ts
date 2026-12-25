import { Notificacion } from '../entities/notificacion.entity';
import { TipoNotificacion } from '../enums/tipo-notificacion.enum';

export type NotificacionMiaPublico = {
  idNotificacion: number;
  tipo: TipoNotificacion;
  titulo: string;
  fecha: string;
  mensaje: string;
};

export function notificacionMiaPublico(
  notificacion: Notificacion,
): NotificacionMiaPublico {
  return {
    idNotificacion: notificacion.idNotificacion,
    tipo: notificacion.tipo,
    titulo: notificacion.titulo,
    fecha: String(notificacion.fecha),
    mensaje: notificacion.mensaje,
  };
}
