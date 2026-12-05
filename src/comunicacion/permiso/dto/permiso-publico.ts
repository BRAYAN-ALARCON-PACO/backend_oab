import { Administrador } from '../../../usuario/administrador/entities/administrador.entity';
import { Tutor } from '../../../usuario/tutor/entities/tutor.entity';
import { perfilAdministrador, perfilTutor } from '../../../usuario/usuario-publico';
import { Permiso } from '../entities/permiso.entity';

export const RELACIONES_PERMISO = {
  tutor: { usuario: { rol: true } },
  administrador: { usuario: { rol: true } },
} as const;

export function permisoPublico(permiso: Permiso) {
  return {
    idPermiso: permiso.idPermiso,
    motivo: permiso.motivo,
    urlEvidencia: permiso.urlEvidencia,
    fechaInicio: permiso.fechaInicio,
    fechaFin: permiso.fechaFin,
    estado: permiso.estado,
    idUsuarioTutor: permiso.idUsuarioTutor,
    idUsuarioAdministrador: permiso.idUsuarioAdministrador,
    ...(permiso.tutor?.usuario
      ? { tutor: perfilTutor(permiso.tutor as Tutor) }
      : {}),
    ...(permiso.administrador?.usuario
      ? {
          administrador: perfilAdministrador(
            permiso.administrador as Administrador,
          ),
        }
      : {}),
  };
}