import type { CursoEstudianteSupervisado } from './supervisa-publico';
import type { BloqueHorarioTutor } from '../../../asignacion/dicta/dto/dicta-tutor-publico';

export type TrimestreVigenteTutor = {
  idTrimestre: number;
  numero: number;
  fechaIni: string;
  fechaFin: string;
  estado: boolean;
};

export type ResumenAsistenciaTutor = {
  presentes: number;
  atrasos: number;
  faltas: number;
  permisos: number;
  total: number;
  porcentajeAsistencia: number;
};

export type AlertaActivaTutor = {
  idAlerta: number;
  nivel: number;
  fecha: string;
  motivo: string;
};

export type ProximaCitacionTutor = {
  idCitacion: number;
  objetivo: string;
  motivo: string;
  fechaEmision: string;
  fechaCita: string;
  estado: string;
  docente: {
    nombre: string;
    paterno: string;
    materno: string;
  };
};

export type UltimaObservacionTutor = {
  idObservacion: number;
  fecha: string;
  tipo: string;
  motivo: string;
  descripcion: string;
  materia: { idMateria: number; nombre: string };
  docente: {
    nombre: string;
    paterno: string;
    materno: string;
  };
};

export type ResumenDashboardTutorPublico = {
  curso: CursoEstudianteSupervisado | null;
  trimestreVigente: TrimestreVigenteTutor | null;
  promedioGeneral: number | null;
  resumenAsistencia: ResumenAsistenciaTutor;
  alertasActivas: AlertaActivaTutor[];
  proximaCitacion: ProximaCitacionTutor | null;
  ultimaObservacion: UltimaObservacionTutor | null;
  horarioHoy: BloqueHorarioTutor[];
};
