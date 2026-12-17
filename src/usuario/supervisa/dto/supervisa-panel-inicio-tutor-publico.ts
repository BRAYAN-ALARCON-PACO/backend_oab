import type { CursoEstudianteSupervisado } from './supervisa-publico';
import type {
  ResumenAsistenciaTutor,
  TrimestreVigenteTutor,
} from './supervisa-resumen-tutor-publico';

export type ResumenObservacionesHijoTutor = {
  total: number;
  felicitaciones: number;
  leves: number;
  graves: number;
};

export type EstadisticaHijoPanelInicioTutor = {
  idEstudiante: number;
  nombre: string;
  paterno: string;
  materno: string;
  parentesco: string;
  esPrincipal: boolean;
  curso: CursoEstudianteSupervisado | null;
  promedioGeneral: number | null;
  resumenAsistencia: ResumenAsistenciaTutor;
  observaciones: ResumenObservacionesHijoTutor;
  comunicados: number;
  citacionesPendientes: number;
  alertasActivas: number;
};

export type PanelInicioTutorPublico = {
  trimestreVigente: TrimestreVigenteTutor | null;
  hijos: EstadisticaHijoPanelInicioTutor[];
};