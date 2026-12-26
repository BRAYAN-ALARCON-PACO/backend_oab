import type { Asistencia } from '../entities/asistencia.entity';
import { EstadoAsistencia } from '../enums/estado-asistencia.enum';
import {
  calcularResumenAsistencia,
  type ResumenAsistencia,
} from './asistencia-resumen.util';
import { cadenaFechaAsistencia } from './cadena-fecha-asistencia.util';
import { normalizarEstadoAsistencia } from './normalizar-estado-asistencia.util';

export type RegistroAsistenciaDia = {
  fecha: string;
  estado: EstadoAsistencia;
};

export function mapRegistrosAsistenciaNormalizados(
  registros: Asistencia[],
): RegistroAsistenciaDia[] {
  return registros.map((item) => ({
    fecha: cadenaFechaAsistencia(item.fecha),
    estado: normalizarEstadoAsistencia(item.estado, {
      idPermiso: item.idPermiso,
    }),
  }));
}

export function filtrarRegistrosEnRango<T extends { fecha: string }>(
  registros: T[],
  fechaIni: string,
  fechaFin: string,
): T[] {
  return registros.filter(
    (item) => item.fecha >= fechaIni && item.fecha <= fechaFin,
  );
}

export function periodoGestionDesdeTrimestres(
  trimestres: Array<{ fechaIni: string; fechaFin: string }>,
): { fechaIni: string; fechaFin: string } | null {
  if (!trimestres.length) {
    return null;
  }
  let fechaIni = trimestres[0].fechaIni;
  let fechaFin = trimestres[0].fechaFin;
  for (const tri of trimestres) {
    if (tri.fechaIni < fechaIni) {
      fechaIni = tri.fechaIni;
    }
    if (tri.fechaFin > fechaFin) {
      fechaFin = tri.fechaFin;
    }
  }
  return { fechaIni, fechaFin };
}

export type ResumenAsistenciaTrimestre = ResumenAsistencia & {
  idTrimestre: number;
  numero: number;
  estado?: boolean;
};

export function resumenesAsistenciaPorTrimestre(
  registros: RegistroAsistenciaDia[],
  trimestres: Array<{
    idTrimestre: number;
    numero: number;
    fechaIni: string;
    fechaFin: string;
    estado?: boolean;
  }>,
): ResumenAsistenciaTrimestre[] {
  return trimestres.map((tri) => ({
    idTrimestre: tri.idTrimestre,
    numero: tri.numero,
    estado: tri.estado,
    ...calcularResumenAsistencia(
      filtrarRegistrosEnRango(registros, tri.fechaIni, tri.fechaFin),
    ),
  }));
}
