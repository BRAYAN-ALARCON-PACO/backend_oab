import { anioDeCadenaFecha } from '../../../common/utils/fecha-la-paz.util';

export function permisoIntersectaGestion(
  fechaInicio: string,
  fechaFin: string,
  anioVigente: number,
): boolean {
  const inicio = anioDeCadenaFecha(fechaInicio);
  const fin = anioDeCadenaFecha(fechaFin);
  return inicio === anioVigente || fin === anioVigente;
}

export function enumerarFechasRango(
  fechaInicio: string,
  fechaFin: string,
): string[] {
  const out: string[] = [];
  const [y0, m0, d0] = fechaInicio.split('-').map(Number);
  const [y1, m1, d1] = fechaFin.split('-').map(Number);
  let cursor = Date.UTC(y0, m0 - 1, d0);
  const fin = Date.UTC(y1, m1 - 1, d1);
  while (cursor <= fin) {
    const dt = new Date(cursor);
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    out.push(`${yy}-${mm}-${dd}`);
    cursor += 86_400_000;
  }
  return out;
}

export function fechasPermisoEnGestionActual(
  fechaInicio: string,
  fechaFin: string,
  anioVigente: number,
): boolean {
  return (
    anioDeCadenaFecha(fechaInicio) === anioVigente &&
    anioDeCadenaFecha(fechaFin) === anioVigente
  );
}
