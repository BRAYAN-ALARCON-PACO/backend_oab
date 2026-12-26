import type { BloqueHorarioTutor } from '../../../asignacion/dicta/dto/dicta-tutor-publico';
import type { CursoEstudianteSupervisado } from '../../supervisa/dto/supervisa-publico';

export type MateriaAsignacionDocente = {
  idMateria: number;
  nombre: string;
};

export type CursoAsignacionDocente = CursoEstudianteSupervisado & {
  esAsesor: boolean;
  materias: MateriaAsignacionDocente[];
};

export type TrimestreGestionDocente = {
  idTrimestre: number;
  numero: number;
  fechaIni: string;
  fechaFin: string;
  estado: boolean;
};

export type DocenteContextoPublico = {
  gestionConsultada: number;
  gestionActual: number;
  gestionesDisponibles: number[];
  cursos: CursoAsignacionDocente[];
  trimestresGestion: TrimestreGestionDocente[];
};

export type DocenteHorarioPublico = {
  gestionConsultada: number;
  bloques: BloqueHorarioTutor[];
};
