import type { CursoEstudianteSupervisado } from '../../../usuario/supervisa/dto/supervisa-publico';
import { Docente } from '../../../usuario/docente/entities/docente.entity';
import { Usuario } from '../../../usuario/entities/usuario.entity';
import { Dicta } from '../entities/dicta.entity';

export type BloqueHorarioTutor = {
  idDia: number;
  dia: string;
  horaIni: string;
  horaFin: string;
  materia: {
    idMateria: number;
    nombre: string;
    cargaHoraria: number;
  };
  docente: {
    nombre: string;
    paterno: string;
    materno: string;
  };
  curso: {
    idGrado: number;
    idParalelo: number;
    grado: string;
    paralelo: string;
  };
};

export type HorarioTutorPublico = {
  curso: CursoEstudianteSupervisado | null;
  bloques: BloqueHorarioTutor[];
};

export const RELACIONES_DICTA_TUTOR = {
  dia: true,
  materia: true,
  docente: { usuario: true },
  paralelo: { grado: true },
} as const;

export function docenteNombreTutor(
  docente: Docente,
): BloqueHorarioTutor['docente'] {
  const usuario = docente.usuario as Usuario | undefined;
  return {
    nombre: usuario?.nombre ?? '',
    paterno: usuario?.paterno ?? '',
    materno: usuario?.materno ?? '',
  };
}

export function bloqueHorarioTutorDesdeDicta(
  registro: Dicta,
): BloqueHorarioTutor {
  return {
    idDia: registro.idDia,
    dia: registro.dia?.nombre ?? '',
    horaIni: registro.horaIni,
    horaFin: registro.horaFin,
    materia: {
      idMateria: registro.idMateria,
      nombre: registro.materia?.nombre ?? '',
      cargaHoraria: registro.materia?.cargaHoraria ?? 0,
    },
    docente: docenteNombreTutor(registro.docente),
    curso: {
      idGrado: registro.idGrado,
      idParalelo: registro.idParalelo,
      grado: registro.paralelo?.grado?.nombre ?? '',
      paralelo: registro.paralelo?.nombre ?? '',
    },
  };
}
