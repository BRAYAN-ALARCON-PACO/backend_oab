import { Estudiante } from '../../../usuario/estudiante/entities/estudiante.entity';
import { perfilEstudiante } from '../../../usuario/usuario-publico';
import { Permiso } from '../../permiso/entities/permiso.entity';
import { permisoPublico } from '../../permiso/dto/permiso-publico';
import { Asistencia } from '../entities/asistencia.entity';

export const RELACIONES_ASISTENCIA = {
  estudiante: { usuario: { rol: true } },
  permiso: {
    tutor: { usuario: { rol: true } },
    administrador: { usuario: { rol: true } },
  },
} as const;

export function asistenciaPublico(asistencia: Asistencia) {
  return {
    idAsistencia: asistencia.idAsistencia,
    fecha: asistencia.fecha,
    estado: asistencia.estado,
    idUsuarioEstudiante: asistencia.idUsuarioEstudiante,
    idPermiso: asistencia.idPermiso,
    ...(asistencia.estudiante?.usuario
      ? {
          estudiante: perfilEstudiante(asistencia.estudiante as Estudiante),
        }
      : {}),
    ...(asistencia.permiso
      ? { permiso: permisoPublico(asistencia.permiso as Permiso) }
      : {}),
  };
}