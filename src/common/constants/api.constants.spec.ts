import {
  API_GLOBAL_PREFIX,
  pathHttpSinPrefijoApi,
  rutaConPrefijoGlobal,
} from './api.constants';

describe('api.constants', () => {
  it('expone el prefijo api/v1', () => {
    expect(API_GLOBAL_PREFIX).toBe('api/v1');
  });

  it('arma rutas con prefijo', () => {
    expect(rutaConPrefijoGlobal('/auth/me')).toBe('/api/v1/auth/me');
  });

  it('normaliza paths HTTP con prefijo', () => {
    expect(pathHttpSinPrefijoApi('/api/v1/auth/logout')).toBe('/auth/logout');
    expect(pathHttpSinPrefijoApi('/auth/logout')).toBe('/auth/logout');
  });
});
