import { Usuario } from '../../../usuario/entities/usuario.entity';
import { usuarioPublico } from '../../../usuario/usuario-publico';
import { Notificacion } from '../entities/notificacion.entity';

export const RELACIONES_NOTIFICACION = {
  usuario: { rol: true },
} as const;

export function notificacionPublico(notificacion: Notificacion) {
  return {
    idNotificacion: notificacion.idNotificacion,
    tipo: notificacion.tipo,
    titulo: notificacion.titulo,
    fecha: notificacion.fecha,
    mensaje: notificacion.mensaje,
    idUsuario: notificacion.idUsuario,
    ...(notificacion.usuario
      ? { usuario: usuarioPublico(notificacion.usuario as Usuario) }
      : {}),
  };
}