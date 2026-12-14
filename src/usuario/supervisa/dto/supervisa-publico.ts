import type { Inscripcion } from '../../../inscripcion/entities/inscripcion.entity';
import type { Paralelo } from '../../../estructura/paralelo/entities/paralelo.entity';
import type { Grado } from '../../../estructura/grado/entities/grado.entity';
import type { Nivel } from '../../../estructura/nivel/entities/nivel.entity';
import { Estudiante } from '../../estudiante/entities/estudiante.entity';
import { Tutor } from '../../tutor/entities/tutor.entity';
import { perfilEstudiante, perfilTutor } from '../../usuario-publico';
import { Supervisa } from '../entities/supervisa.entity';

export const RELACIONES_SUPERVISA = {
  estudiante: { usuario: { rol: true } },
  tutor: { usuario: { rol: true } },
} as const;

export const RELACIONES_SUPERVISA_TUTOR = {
  estudiante: { usuario: true },
} as const;

export type CursoEstudianteSupervisado = {
  idGrado: number;
  idParalelo: number;
  grado: string;
  paralelo: string;
  nivel: string;
  turno: string;
};

export type EstudianteSupervisadoPublico = {
  idEstudiante: number;
  nombre: string;
  paterno: string;
  materno: string;
  parentesco: string;
  esPrincipal: boolean;
  curso: CursoEstudianteSupervisado | null;
};

export function cursoDesdeInscripcion(
  inscripcion: Inscripcion | null | undefined,
): CursoEstudianteSupervisado | null {
  if (!inscripcion?.paralelo) {
    return null;
  }
  const paralelo = inscripcion.paralelo;
  const grado = paralelo.grado as Grado | undefined;
  const nivel = grado?.nivel;
  if (!grado || !nivel) {
    return null;
  }
  return {
    idGrado: inscripcion.idGrado,
    idParalelo: inscripcion.idParalelo,
    grado: grado.nombre,
    paralelo: paralelo.nombre,
    nivel: nivel.nombre,
    turno: nivel.turno,
  };
}

export function estudianteSupervisadoPublico(
  registro: Supervisa,
  curso: CursoEstudianteSupervisado | null,
): EstudianteSupervisadoPublico {
  const usuario = registro.estudiante?.usuario;
  return {
    idEstudiante: registro.idUsuarioEstudiante,
    nombre: usuario?.nombre ?? '',
    paterno: usuario?.paterno ?? '',
    materno: usuario?.materno ?? '',
    parentesco: registro.parentesco,
    esPrincipal: registro.esPrincipal,
    curso,
  };
}

export function supervisaPublico(registro: Supervisa) {
  return {
    idUsuarioEstudiante: registro.idUsuarioEstudiante,
    idUsuarioTutor: registro.idUsuarioTutor,
    parentesco: registro.parentesco,
    esPrincipal: registro.esPrincipal,
    ...(registro.estudiante?.usuario
      ? { estudiante: perfilEstudiante(registro.estudiante) }
      : {}),
    ...(registro.tutor?.usuario ? { tutor: perfilTutor(registro.tutor) } : {}),
  };
}
