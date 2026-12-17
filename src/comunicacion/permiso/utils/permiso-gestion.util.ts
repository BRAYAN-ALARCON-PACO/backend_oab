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
