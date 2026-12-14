/** Fechas fijas para seed (sin depender de la fecha actual). */

export const FECHAS = {
  anioEscolarIni: '2026-02-02',
  inscripcion: '2026-02-03',
  asesoria: '2026-02-03',
  dictaBase: '2026-02-02',
  categoria: '2026-02-01',
  anuncio: '2026-09-15',
  notificacion: '2026-09-16',
  log: '2026-09-10',
  alertaE2: '2026-10-20',
  alertaE3: '2026-11-05',
  citacionE2Emision: '2026-10-21',
  citacionE3Emision: '2026-11-06',
  citacionE3Cita: '2026-12-15',
  permisoE6Ini: '2026-10-01',
  permisoE6Fin: '2026-10-03',
  permisoE7PendIni: '2026-11-10',
  permisoE7PendFin: '2026-11-11',
  permisoE7RechIni: '2026-09-20',
  permisoE7RechFin: '2026-09-21',
  asistenciaE6_1: '2026-10-01',
  asistenciaE6_2: '2026-10-02',
  asistenciaE6_3: '2026-10-03',
  asistenciaE2Falta1: '2026-09-10',
  asistenciaE2Falta2: '2026-09-12',
  asistenciaE2Falta3: '2026-10-05',
  respuesta: '2026-10-01',
  informeE1: '2026-11-20',
  informeE4: '2026-11-25',
  trimestre1Ini: '2026-02-02',
  trimestre1Fin: '2026-05-08',
  trimestre2Ini: '2026-05-11',
  trimestre2Fin: '2026-08-31',
  trimestre3Ini: '2026-09-01',
  trimestre3Fin: '2026-12-02',
  actividadT1: '2026-03-15',
  actividadT2: '2026-06-20',
  actividadT3: '2026-10-10',
  comunicado: '2026-10-20',
  observacion: '2026-09-18',
} as const;

export function fechaActividadTrimestre(numero: 1 | 2 | 3): string {
  if (numero === 1) return FECHAS.actividadT1;
  if (numero === 2) return FECHAS.actividadT2;
  return FECHAS.actividadT3;
}
