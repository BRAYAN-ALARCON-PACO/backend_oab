import { Notificacion } from '../entities/notificacion.entity';

export function notificacionListaPublico(notificacion: Notificacion) {
  return {
    idNotificacion: notificacion.idNotificacion,
    tipo: notificacion.tipo,
    titulo: notificacion.titulo,
    mensaje: notificacion.mensaje,
    fecha: notificacion.fecha,
    esLeida: notificacion.esLeida,
    idReferencia: notificacion.idReferencia,
  };
}
