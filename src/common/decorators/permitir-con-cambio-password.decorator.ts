import { SetMetadata } from '@nestjs/common';

export const PERMITIR_CON_CAMBIO_PASSWORD = 'permitirConCambioPassword';

export const PermitirConCambioPassword = () =>
  SetMetadata(PERMITIR_CON_CAMBIO_PASSWORD, true);
