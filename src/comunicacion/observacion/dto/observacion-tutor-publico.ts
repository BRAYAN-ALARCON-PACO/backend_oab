import { docenteNombreTutor } from '../../../asignacion/dicta/dto/dicta-tutor-publico';
import { TipoObservacion } from '../enums/tipo-observacion.enum';
import { Observacion } from '../entities/observacion.entity';

export type ObservacionTutorItem = {
  idObservacion: number;
  fecha: string;
  tipo: TipoObservacion;
  motivo: string;
  descripcion: string;
  materia: { idMateria: number; nombre: string };
  docente: { nombre: string; paterno: string; materno: string };
};

export type ObservacionTutorPublico = {
  materias: { idMateria: number; nombre: string }[];
  items: ObservacionTutorItem[];
};

export const RELACIONES_OBSERVACION_TUTOR = {
  materia: true,
  docente: { usuario: true },
} as const;

export function observacionTutorItem(
  observacion: Observacion,
): ObservacionTutorItem {
  return {
    idObservacion: observacion.idObservacion,
    fecha: observacion.fecha,
    tipo: observacion.tipo,
    motivo: observacion.motivo,
    descripcion: observacion.descripcion,
    materia: {
      idMateria: observacion.idMateria,
      nombre: observacion.materia?.nombre ?? '',
    },
    docente: docenteNombreTutor(observacion.docente),
  };
}
