import { Estudiante } from '../../estudiante/entities/estudiante.entity';
import { Tutor } from '../../tutor/entities/tutor.entity';
import { perfilEstudiante, perfilTutor } from '../../usuario-publico';
import { Supervisa } from '../entities/supervisa.entity';

export const RELACIONES_SUPERVISA = {
  estudiante: { usuario: { rol: true } },
  tutor: { usuario: { rol: true } },
} as const;

export function supervisaPublico(registro: Supervisa) {
  return {
    idUsuarioEstudiante: registro.idUsuarioEstudiante,
    idUsuarioTutor: registro.idUsuarioTutor,
    parentesco: registro.parentesco,
    esPrincipal: registro.esPrincipal,
    ...(registro.estudiante?.usuario
      ? { estudiante: perfilEstudiante(registro.estudiante as Estudiante) }
      : {}),
    ...(registro.tutor?.usuario
      ? { tutor: perfilTutor(registro.tutor as Tutor) }
      : {}),
  };
}