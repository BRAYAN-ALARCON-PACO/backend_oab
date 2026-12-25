import { EstadoCitacion } from '../enums/estado-citacion.enum';
import { Citacion } from '../entities/citacion.entity';

export type CitacionTutorItem = {
  idCitacion: number;
  objetivo: string;
  motivo: string;
  fechaEmision: string;
  fechaCita: string;
  estado: EstadoCitacion;
  docente: { nombre: string; paterno: string; materno: string };
};

export type CitacionTutorPublico = {
  items: CitacionTutorItem[];
};

export const RELACIONES_CITACION_TUTOR = {
  emisor: true,
} as const;

export function citacionTutorItem(citacion: Citacion): CitacionTutorItem {
  return {
    idCitacion: citacion.idCitacion,
    objetivo: citacion.objetivo,
    motivo: citacion.motivo,
    fechaEmision: citacion.fechaEmision,
    fechaCita: citacion.fechaCita,
    estado: citacion.estado,
    docente: {
      nombre: citacion.emisor?.nombre ?? '',
      paterno: citacion.emisor?.paterno ?? '',
      materno: citacion.emisor?.materno ?? '',
    },
  };
}
