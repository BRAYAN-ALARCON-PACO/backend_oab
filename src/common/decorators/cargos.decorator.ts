import { SetMetadata } from '@nestjs/common';
import { CargoAdministrador } from '../enums/cargo-administrador.enum';

export const CARGOS_KEY = 'cargos_admin';
export const Cargos = (...cargos: CargoAdministrador[]) =>
  SetMetadata(CARGOS_KEY, cargos);
