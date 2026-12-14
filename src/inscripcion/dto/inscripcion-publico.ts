import { paraleloPublico } from '../../estructura/paralelo/dto/paralelo-publico';
import { perfilEstudiante } from '../../usuario/usuario-publico';
import { Inscripcion } from '../entities/inscripcion.entity';

export const RELACIONES_INSCRIPCION = {
  estudiante: { usuario: { rol: true } },
  paralelo: { grado: { nivel: true } },
} as const;

export function inscripcionPublico(inscripcion: Inscripcion) {
  return {
    idInscripcion: inscripcion.idInscripcion,
    fecha: inscripcion.fecha,
    estado: inscripcion.estado,
    idUsuarioEstudiante: inscripcion.idUsuarioEstudiante,
    idGrado: inscripcion.idGrado,
    idParalelo: inscripcion.idParalelo,
    ...(inscripcion.estudiante?.usuario
      ? {
          estudiante: perfilEstudiante(inscripcion.estudiante),
        }
      : {}),
    ...(inscripcion.paralelo
      ? {
          paralelo: paraleloPublico(inscripcion.paralelo),
        }
      : {}),
  };
}
