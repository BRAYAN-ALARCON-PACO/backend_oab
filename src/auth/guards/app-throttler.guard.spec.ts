import * as jwt from 'jsonwebtoken';

import { ConfigService } from '@nestjs/config';

import { AppThrottlerGuard } from './app-throttler.guard';
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from '../../common/constants/auth.constants';

const ACCESS_SECRET = 'test-access-secret-minimum-32-chars!!';
const REFRESH_SECRET = 'test-refresh-secret-minimum-32-chars!';

function crearGuard() {
  const config = {
    getOrThrow: (key: string) => {
      if (key === 'JWT_ACCESS_SECRET') return ACCESS_SECRET;
      if (key === 'JWT_REFRESH_SECRET') return REFRESH_SECRET;
      throw new Error(`unexpected key ${key}`);
    },
  } as ConfigService;

  return new AppThrottlerGuard({} as never, {} as never, {} as never, config);
}

describe('AppThrottlerGuard', () => {
  const guard = crearGuard();

  const getTracker = (req: Record<string, unknown>) =>
    (
      guard as unknown as {
        getTracker: (r: Record<string, unknown>) => Promise<string>;
      }
    ).getTracker(req);

  it('usa ip:username en POST /auth/login', async () => {
    const tracker = await getTracker({
      method: 'POST',
      path: '/api/v1/auth/login',
      ip: '1.2.3.4',
      body: { username: 'Admin' },
      socket: { remoteAddress: '1.2.3.4' },
    });
    expect(tracker).toBe('1.2.3.4:admin');
  });

  it('usa solo ip en rutas sin token válido', async () => {
    const tracker = await getTracker({
      method: 'GET',
      path: '/api/v1/notificacion/mias',
      ip: '9.9.9.9',
      headers: {},
      cookies: {},
      socket: { remoteAddress: '9.9.9.9' },
    });
    expect(tracker).toBe('9.9.9.9');
  });

  it('distingue usuarios con la misma IP por access token válido', async () => {
    const token1 = jwt.sign(
      { sub: 1, username: 'a', rol: 'docente' },
      ACCESS_SECRET,
    );
    const token2 = jwt.sign(
      { sub: 2, username: 'b', rol: 'docente' },
      ACCESS_SECRET,
    );

    const base = {
      method: 'GET',
      path: '/api/v1/auth/me',
      ip: '5.5.5.5',
      socket: { remoteAddress: '5.5.5.5' },
    };

    const t1 = await getTracker({
      ...base,
      headers: { authorization: `Bearer ${token1}` },
    });
    const t2 = await getTracker({
      ...base,
      headers: { authorization: `Bearer ${token2}` },
    });

    expect(t1).toBe('user:1');
    expect(t2).toBe('user:2');
    expect(t1).not.toBe(t2);
  });

  it('token falso o firma incorrecta cuenta por IP', async () => {
    const tracker = await getTracker({
      method: 'GET',
      path: '/api/v1/auth/me',
      ip: '8.8.8.8',
      headers: { authorization: 'Bearer token-invalido' },
      socket: { remoteAddress: '8.8.8.8' },
    });
    expect(tracker).toBe('8.8.8.8');

    const malFirmado = jwt.sign(
      { sub: 9, username: 'x', rol: 'administrador' },
      'otro-secret-distinto-de-32-caracteres-min',
    );
    const tracker2 = await getTracker({
      method: 'GET',
      path: '/api/v1/auth/me',
      ip: '8.8.8.8',
      headers: { authorization: `Bearer ${malFirmado}` },
      socket: { remoteAddress: '8.8.8.8' },
    });
    expect(tracker2).toBe('8.8.8.8');
  });

  it('usa user:sub en POST /auth/refresh con refresh válido', async () => {
    const refresh = jwt.sign(
      { sub: 42, username: 'u', rol: 'tutor', typ: 'refresh', jti: 'jti-1' },
      REFRESH_SECRET,
    );
    const tracker = await getTracker({
      method: 'POST',
      path: '/api/v1/auth/refresh',
      ip: '1.1.1.1',
      cookies: { [REFRESH_TOKEN_COOKIE]: refresh },
      socket: { remoteAddress: '1.1.1.1' },
    });
    expect(tracker).toBe('user:42');
  });

  it('lee access desde cookie', async () => {
    const access = jwt.sign(
      { sub: 7, username: 'c', rol: 'estudiante' },
      ACCESS_SECRET,
    );
    const tracker = await getTracker({
      method: 'PATCH',
      path: '/api/v1/auth/change-password',
      ip: '2.2.2.2',
      cookies: { [ACCESS_TOKEN_COOKIE]: access },
      socket: { remoteAddress: '2.2.2.2' },
    });
    expect(tracker).toBe('user:7');
  });
});
