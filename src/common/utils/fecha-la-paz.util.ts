/** Zona horaria oficial para el calendario escolar (Bolivia). */
export const ZONA_AMERICA_LA_PAZ = 'America/La_Paz';

/**
 * Año calendario actual según la hora en America/La_Paz.
 */
export function anioActualEnZonaLaPaz(
  fechaReferencia: Date = new Date(),
): number {
  return anioDeFechaEnZonaLaPaz(fechaReferencia);
}

/**
 * Año calendario de una fecha instantánea interpretada en America/La_Paz.
 */
export function anioDeFechaEnZonaLaPaz(fecha: Date): number {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONA_AMERICA_LA_PAZ,
    year: 'numeric',
  }).formatToParts(fecha);
  const anio = partes.find((p) => p.type === 'year')?.value;
  const parsed = Number(anio);
  if (!Number.isFinite(parsed)) {
    throw new Error('No se pudo determinar el año en zona America/La_Paz');
  }
  return parsed;
}

/**
 * Año de una columna `date` (YYYY-MM-DD) tal como se almacena en inscripción.
 * Usa el componente calendario sin desplazamiento de huso horario.
 */
export function anioDeCadenaFecha(fecha: string): number {
  const segmento = fecha.trim().slice(0, 4);
  const parsed = Number(segmento);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error('Fecha inválida');
  }
  return parsed;
}

/** Fecha calendario YYYY-MM-DD en America/La_Paz. */
export function fechaCadenaHoyEnZonaLaPaz(
  fechaReferencia: Date = new Date(),
): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_AMERICA_LA_PAZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(fechaReferencia);
}

/** Nombre del día de la semana en español (America/La_Paz). */
export function nombreDiaSemanaEnZonaLaPaz(
  fechaReferencia: Date = new Date(),
): string {
  return new Intl.DateTimeFormat('es-BO', {
    timeZone: ZONA_AMERICA_LA_PAZ,
    weekday: 'long',
  }).format(fechaReferencia);
}

export function normalizarNombreDia(nombre: string): string {
  return nombre.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

/** Meses YYYY-MM desde fechaIni hasta fechaFin (inclusive), ordenados. */
export function mesesEnRango(fechaIni: string, fechaFin: string): string[] {
  const [y0, m0] = fechaIni.slice(0, 7).split('-').map(Number);
  const [y1, m1] = fechaFin.slice(0, 7).split('-').map(Number);
  if (
    !Number.isInteger(y0) ||
    !Number.isInteger(m0) ||
    !Number.isInteger(y1) ||
    !Number.isInteger(m1)
  ) {
    throw new Error('Rango de fechas inválido');
  }
  const result: string[] = [];
  let y = y0;
  let m = m0;
  while (y < y1 || (y === y1 && m <= m1)) {
    result.push(`${y}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return result;
}
