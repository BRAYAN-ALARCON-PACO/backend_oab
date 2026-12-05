import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { paraleloPublico } from '../../estructura/paralelo/dto/paralelo-publico';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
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
          estudiante: perfilEstudiante(
            inscripcion.estudiante as Estudiante,
          ),
        }
      : {}),
    ...(inscripcion.paralelo
      ? {
          paralelo: paraleloPublico(inscripcion.paralelo as Paralelo),
        }
      : {}),
  };
}