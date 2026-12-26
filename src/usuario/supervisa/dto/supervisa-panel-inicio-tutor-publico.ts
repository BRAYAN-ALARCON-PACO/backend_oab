import type { BloqueHorarioTutor } from '../../../asignacion/dicta/dto/dicta-tutor-publico';
import type { CursoEstudianteSupervisado } from './supervisa-publico';
import type {
  ResumenAsistenciaTutor,
  TrimestreVigenteTutor,
} from './supervisa-resumen-tutor-publico';

export type DocenteAsesorTutor = BloqueHorarioTutor['docente'];

export type ResumenObservacionesHijoTutor = {
  total: number;
  felicitaciones: number;
  leves: number;
  graves: number;
};

export type RendimientoTrimestreHijoTutor = {
  idTrimestre: number;
  numero: number;
  estado: boolean;
  promedioGeneral: number | null;
  materiasEvaluadas: number;
};

export type RendimientoMesHijoTutor = {
  mes: string;
  promedioGeneral: number | null;
  evaluaciones: number;
};

export type AsistenciaTrimestreHijoTutor = {
  idTrimestre: number;
  numero: number;
  estado: boolean;
  presentes: number;
  atrasos: number;
  faltas: number;
  permisos: number;
  total: number;
  porcentajeAsistencia: number;
};

export type EstadisticaHijoPanelInicioTutor = {
  idEstudiante: number;
  nombre: string;
  paterno: string;
  materno: string;
  parentesco: string;
  esPrincipal: boolean;
  curso: CursoEstudianteSupervisado | null;
  docenteAsesor: DocenteAsesorTutor | null;
  promedioGeneral: number | null;
  promedioGestionAcumulado: number | null;
  rendimientoPorTrimestre: RendimientoTrimestreHijoTutor[];
  rendimientoPorMes: RendimientoMesHijoTutor[];
  resumenAsistencia: ResumenAsistenciaTutor;
  asistenciaPorTrimestre: AsistenciaTrimestreHijoTutor[];
  observaciones: ResumenObservacionesHijoTutor;
  comunicados: number;
  citacionesPendientes: number;
  alertasActivas: number;
};

export type PanelInicioTutorPublico = {
  gestionActual: number;
  trimestreVigente: TrimestreVigenteTutor | null;
  trimestresGestion: TrimestreVigenteTutor[];
  hijos: EstadisticaHijoPanelInicioTutor[];
};
