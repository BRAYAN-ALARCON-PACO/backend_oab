import { ConfigService } from '@nestjs/config';
import { ACCESS_TOKEN_COOKIE } from '../common/constants/auth.constants';

const UNIDADES: Record<string, number> = {
  s: 1000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
};

export function tiempoExpiracionMs(valor: string): number {
  const match = /^(\d+)([smhd])$/.exec(valor.trim());
  if (!match) {
    return 15 * 60 * 1000;
  }
  return Number(match[1]) * UNIDADES[match[2]];
}

export function opcionesCookieAccess(config: ConfigService) {
  const expira = config.get<string>('JWT_ACCESS_EXPIRES_IN') ?? '15m';
  return {
    httpOnly: true,
    secure: config.get<string>('NODE_ENV') === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: tiempoExpiracionMs(expira),
  };
}

export function opcionesCookieRefresh(config: ConfigService) {
  const expira = config.get<string>('JWT_REFRESH_EXPIRES_IN') ?? '7d';
  return {
    httpOnly: true,
    secure: config.get<string>('NODE_ENV') === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: tiempoExpiracionMs(expira),
  };
}

export function opcionesLimpiarCookie(config: ConfigService) {
  const opciones = opcionesCookieAccess(config);
  return {
    httpOnly: opciones.httpOnly,
    secure: opciones.secure,
    sameSite: opciones.sameSite,
    path: opciones.path,
  };
}

export { ACCESS_TOKEN_COOKIE };
