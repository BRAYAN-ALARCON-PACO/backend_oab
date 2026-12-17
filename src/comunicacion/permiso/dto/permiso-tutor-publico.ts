import { EstadoPermiso } from '../enums/estado-permiso.enum';

export type VinculacionPermisoTutor =
  'ESTUDIANTE' | 'TUTOR_UNICO' | 'PENDIENTE_ASIGNACION';

export type PermisoTutorEstudiantePublico = {
  idPermiso: number;
  motivo: string;
  urlEvidencia: string;
  fechaInicio: string;
  fechaFin: string;
  estado: EstadoPermiso;
  vinculacion: VinculacionPermisoTutor;
  esPropio: boolean;
  fechasAsistencia: string[];
};

export type ListaPermisosTutorEstudiantePublico = {
  items: PermisoTutorEstudiantePublico[];
};
