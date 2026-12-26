import { EstadoAsistencia } from '../enums/estado-asistencia.enum';

const VALORES_VALIDOS = new Set<string>(Object.values(EstadoAsistencia));

const ALIAS_ESTADO: Record<string, EstadoAsistencia> = {
  AUSENTE: EstadoAsistencia.FALTA,
  TARDE: EstadoAsistencia.ATRASO,
  TARDANZA: EstadoAsistencia.ATRASO,
  ATRASADO: EstadoAsistencia.ATRASO,
  JUSTIFICADO: EstadoAsistencia.PERMISO,
  JUSTIFICADA: EstadoAsistencia.PERMISO,
};

export function normalizarEstadoAsistencia(
  raw: unknown,
  opts?: { idPermiso?: number | null },
): EstadoAsistencia {
  if (typeof raw === 'string') {
    const u = raw.trim().toUpperCase();
    if (VALORES_VALIDOS.has(u)) {
      return u as EstadoAsistencia;
    }
    const alias = ALIAS_ESTADO[u];
    if (alias) {
      return alias;
    }
  }
  if (opts?.idPermiso != null) {
    return EstadoAsistencia.PERMISO;
  }
  return EstadoAsistencia.FALTA;
}
