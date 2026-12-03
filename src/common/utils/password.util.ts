import { randomBytes } from 'crypto';
import { PASSWORD_FUERTE } from '../constants/auth.constants';

const SIMBOLOS = '@$!%*?&';

export function generarPasswordTemporal(): string {
  const aleatorio = randomBytes(12).toString('base64url');
  const simbolo = SIMBOLOS[aleatorio.charCodeAt(0) % SIMBOLOS.length];
  const password = `Aa1${simbolo}${aleatorio}`;
  if (!PASSWORD_FUERTE.test(password) || password.length > 72) {
    return `Aa1*${aleatorio.slice(0, 20)}`;
  }
  return password;
}
