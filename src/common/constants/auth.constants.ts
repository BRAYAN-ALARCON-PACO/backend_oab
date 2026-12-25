export const BCRYPT_ROUNDS = 12;
export const ACCESS_TOKEN_COOKIE = 'accessToken';
export const REFRESH_TOKEN_COOKIE = 'refreshToken';

/** Hash bcrypt fijo para igualar tiempos cuando el usuario no existe. */
export const DUMMY_BCRYPT_HASH =
  '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW';

export const PASSWORD_FUERTE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/;

export const USERNAME_VALIDO = /^[A-Za-z0-9._]{4,50}$/;

export const CI_VALIDO = /^[0-9]{4,10}(-[0-9A-Za-z]{1,3})?$/;

