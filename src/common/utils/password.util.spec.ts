import { PASSWORD_FUERTE } from '../constants/auth.constants';
import { generarPasswordTemporal } from './password.util';

describe('generarPasswordTemporal', () => {
  it('cumple la política de contraseña', () => {
    const password = generarPasswordTemporal();
    expect(password.length).toBeGreaterThanOrEqual(8);
    expect(password.length).toBeLessThanOrEqual(72);
    expect(PASSWORD_FUERTE.test(password)).toBe(true);
  });
});
