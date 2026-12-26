export enum CargoAdministrador {
  DIRECCION = 'DIRECCION',
  SECRETARIA = 'SECRETARIA',
}

export const ETIQUETAS_CARGO_ADMIN: Record<CargoAdministrador, string> = {
  [CargoAdministrador.DIRECCION]: 'Dirección',
  [CargoAdministrador.SECRETARIA]: 'Secretaría',
};
