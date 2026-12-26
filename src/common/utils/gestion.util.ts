import { BadRequestException } from '@nestjs/common';
import { anioActualEnZonaLaPaz } from './fecha-la-paz.util';

export function resolverGestionConsultada(gestion?: number): number {
  const actual = anioActualEnZonaLaPaz();
  if (gestion === undefined) {
    return actual;
  }
  if (!Number.isInteger(gestion) || gestion < 2000 || gestion > 2100) {
    throw new BadRequestException('La gestión debe ser un año válido');
  }
  return gestion;
}
