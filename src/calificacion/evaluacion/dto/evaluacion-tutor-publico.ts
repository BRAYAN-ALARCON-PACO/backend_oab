import type { CursoEstudianteSupervisado } from '../../../usuario/supervisa/dto/supervisa-publico';
import type { PrioridadActividad } from '../../actividad/enums/prioridad-actividad.enum';

export type TrimestreNotasTutor = {
  idTrimestre: number;
  numero: number;
  fechaIni: string;
  fechaFin: string;
  estado: boolean;
};

export type ActividadNotaTutor = {
  idActividad: number;
  descripcion: string;
  prioridad: PrioridadActividad;
  fecha: string;
  puntajeMax: number;
  pesoPorcentaje: number;
  nota: number | null;
};

export type CategoriaNotaTutor = {
  idCategoria: number;
  nombre: string;
  puntajeMax: number;
  aporte: number;
  actividades: ActividadNotaTutor[];
};

export type MateriaNotaTutor = {
  idMateria: number;
  nombre: string;
  notaTrimestre: number;
  categorias: CategoriaNotaTutor[];
};

export type NotasTutorPublico = {
  curso: CursoEstudianteSupervisado | null;
  trimestres: TrimestreNotasTutor[];
  idTrimestreSeleccionado: number | null;
  promedioGeneral: number | null;
  materiasEvaluadas: number;
  materias: MateriaNotaTutor[];
};

export type DetalleNotasTrimestre = {
  promedioGeneral: number | null;
  materiasEvaluadas: number;
  materias: MateriaNotaTutor[];
};
