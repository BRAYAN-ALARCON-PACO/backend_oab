import { ConfigService } from '@nestjs/config';
import { ACCESS_TOKEN_COOKIE } from '../common/constants/auth.constants';
import { rutaConPrefijoGlobal } from '../common/constants/api.constants';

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

function cookieSecure(config: ConfigService): boolean {
  const explícito = config.get<string>('COOKIE_SECURE');
  if (explícito !== undefined && explícito !== '') {
    return explícito === 'true' || explícito === '1';
  }
  return config.get<string>('NODE_ENV') === 'production';
}

function cookieDomain(config: ConfigService): string | undefined {
  const domain = config.get<string>('COOKIE_DOMAIN')?.trim();
  return domain && domain.length > 0 ? domain : undefined;
}

export function opcionesCookieAccess(config: ConfigService) {
  const expira = config.get<string>('JWT_ACCESS_EXPIRES_IN') ?? '15m';
  return {
    httpOnly: true,
    secure: cookieSecure(config),
    sameSite: 'lax' as const,
    path: '/',
    domain: cookieDomain(config),
    maxAge: tiempoExpiracionMs(expira),
  };
}

export function opcionesCookieRefresh(config: ConfigService) {
  const expira = config.get<string>('JWT_REFRESH_EXPIRES_IN') ?? '7d';
  const authPath = rutaConPrefijoGlobal('/auth');
  return {
    httpOnly: true,
    secure: cookieSecure(config),
    sameSite: 'lax' as const,
    path: authPath,
    domain: cookieDomain(config),
    maxAge: tiempoExpiracionMs(expira),
  };
}

export function opcionesLimpiarCookieAccess(config: ConfigService) {
  const opciones = opcionesCookieAccess(config);
  return {
    httpOnly: opciones.httpOnly,
    secure: opciones.secure,
    sameSite: opciones.sameSite,
    path: opciones.path,
    domain: opciones.domain,
  };
}

export function opcionesLimpiarCookieRefresh(config: ConfigService) {
  const opciones = opcionesCookieRefresh(config);
  return {
    httpOnly: opciones.httpOnly,
    secure: opciones.secure,
    sameSite: opciones.sameSite,
    path: opciones.path,
    domain: opciones.domain,
  };
}

export { ACCESS_TOKEN_COOKIE };
