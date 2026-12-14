export const BCRYPT_ROUNDS = 12;
export const ACCESS_TOKEN_COOKIE = 'accessToken';
export const REFRESH_TOKEN_COOKIE = 'refreshToken';

export const PASSWORD_FUERTE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/;

export const USERNAME_VALIDO = /^[A-Za-z0-9._]{4,50}$/;

export const CI_VALIDO = /^[0-9]{4,10}(-[0-9A-Za-z]{1,3})?$/;

export const RUTAS_CON_CAMBIO_PASSWORD = new Set([
  '/auth/change-password',
  '/auth/logout',
  '/auth/me',
]);
