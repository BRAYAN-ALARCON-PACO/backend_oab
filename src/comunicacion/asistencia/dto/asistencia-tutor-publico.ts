import { EstadoPermiso } from '../../permiso/enums/estado-permiso.enum';
import { Asistencia } from '../entities/asistencia.entity';
import { EstadoAsistencia } from '../enums/estado-asistencia.enum';
import { cadenaFechaAsistencia } from '../utils/cadena-fecha-asistencia.util';
import { normalizarEstadoAsistencia } from '../utils/normalizar-estado-asistencia.util';
import type { ResumenAsistencia } from '../utils/asistencia-resumen.util';

export type PermisoResumenAsistenciaTutor = {
  idPermiso: number;
  motivo: string;
  fechaInicio: string;
  fechaFin: string;
  estado: EstadoPermiso;
  urlEvidencia: string;
};

export type ItemAsistenciaTutor = {
  idAsistencia: number;
  fecha: string;
  estado: EstadoAsistencia;
  permiso: PermisoResumenAsistenciaTutor | null;
};

export type TrimestreAsistenciaTutor = {
  idTrimestre: number;
  numero: number;
  fechaIni: string;
  fechaFin: string;
};

export type PeriodoGestionAsistenciaTutor = {
  fechaIni: string;
  fechaFin: string;
};

export type AsistenciaTutorPublico = {
  resumen: ResumenAsistencia;
  items: ItemAsistenciaTutor[];
  itemsGestion: ItemAsistenciaTutor[];
  trimestres: TrimestreAsistenciaTutor[];
  periodoGestion: PeriodoGestionAsistenciaTutor | null;
};

export function permisoResumenDesdeAsistencia(
  asistencia: Asistencia,
): PermisoResumenAsistenciaTutor | null {
  const permiso = asistencia.permiso;
  if (!permiso) {
    return null;
  }
  return {
    idPermiso: permiso.idPermiso,
    motivo: permiso.motivo,
    fechaInicio: permiso.fechaInicio,
    fechaFin: permiso.fechaFin,
    estado: permiso.estado,
    urlEvidencia: permiso.urlEvidencia,
  };
}

export function itemAsistenciaTutor(
  asistencia: Asistencia,
): ItemAsistenciaTutor {
  return {
    idAsistencia: asistencia.idAsistencia,
    fecha: cadenaFechaAsistencia(asistencia.fecha),
    estado: normalizarEstadoAsistencia(asistencia.estado, {
      idPermiso: asistencia.idPermiso,
    }),
    permiso: permisoResumenDesdeAsistencia(asistencia),
  };
}

export const RELACIONES_ASISTENCIA_TUTOR = {
  permiso: true,
} as const;
