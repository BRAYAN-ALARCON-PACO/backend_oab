import { UMBRAL_CONSEJO } from './consejo.constants';

describe('ConsejoService', () => {
  it('usa umbral 45 para inclusión en reporte', () => {
    expect(UMBRAL_CONSEJO).toBe(45);
  });
});
