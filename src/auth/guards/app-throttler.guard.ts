import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import {
  ThrottlerGuard,
  getOptionsToken,
  getStorageToken,
} from '@nestjs/throttler';
import type { ThrottlerModuleOptions } from '@nestjs/throttler';
import type { ThrottlerStorage } from '@nestjs/throttler';
import * as jwt from 'jsonwebtoken';
import type { Request } from 'express';
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from '../../common/constants/auth.constants';
import type {
  AccessPayload,
  RefreshPayload,
} from '../../common/interfaces/payload-jwt.interface';

@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  constructor(
    @Inject(getOptionsToken()) options: ThrottlerModuleOptions,
    @Inject(getStorageToken()) storageService: ThrottlerStorage,
    reflector: Reflector,
    private readonly config: ConfigService,
  ) {
    super(options, storageService, reflector);
  }

  protected getTracker(req: Record<string, unknown>): Promise<string> {
    const request = req as unknown as Request;
    const ip = this.obtenerIp(request);

    if (this.esLogin(request)) {
      const body = request.body as { username?: string } | undefined;
      const username =
        typeof body?.username === 'string'
          ? body.username.trim().toLowerCase()
          : '';
      return Promise.resolve(`${ip}:${username}`);
    }

    if (this.esRefresh(request)) {
      const token = this.leerRefreshToken(request);
      const sub = this.verificarRefresh(token);
      if (sub != null) {
        return Promise.resolve(`user:${sub}`);
      }
      return Promise.resolve(ip);
    }

    const access = this.leerAccessToken(request);
    const sub = this.verificarAccess(access);
    if (sub != null) {
      return Promise.resolve(`user:${sub}`);
    }

    return Promise.resolve(ip);
  }

  private obtenerIp(request: Request): string {
    return (
      (typeof request.ip === 'string' && request.ip) ||
      request.socket?.remoteAddress ||
      'unknown'
    );
  }

  private esLogin(request: Request): boolean {
    if (request.method?.toUpperCase() !== 'POST') {
      return false;
    }
    const path = request.path ?? request.url ?? '';
    return path.endsWith('/auth/login') || path.endsWith('/auth/login/');
  }

  private esRefresh(request: Request): boolean {
    if (request.method?.toUpperCase() !== 'POST') {
      return false;
    }
    const path = request.path ?? request.url ?? '';
    return path.endsWith('/auth/refresh') || path.endsWith('/auth/refresh/');
  }

  private leerAccessToken(request: Request): string | undefined {
    const auth = request.headers?.authorization;
    if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
      const token = auth.slice(7).trim();
      if (token.length > 0) return token;
    }
    const valor: unknown = request.cookies?.[ACCESS_TOKEN_COOKIE];
    return typeof valor === 'string' && valor.length > 0 ? valor : undefined;
  }

  private leerRefreshToken(request: Request): string | undefined {
    const valor: unknown = request.cookies?.[REFRESH_TOKEN_COOKIE];
    return typeof valor === 'string' && valor.length > 0 ? valor : undefined;
  }

  private verificarAccess(token: string | undefined): number | null {
    if (!token) return null;
    try {
      const secret = this.config.getOrThrow<string>('JWT_ACCESS_SECRET');
      const payload = jwt.verify(token, secret) as unknown as AccessPayload;
      if (typeof payload?.sub === 'number' && Number.isFinite(payload.sub)) {
        return payload.sub;
      }
      return null;
    } catch {
      return null;
    }
  }

  private verificarRefresh(token: string | undefined): number | null {
    if (!token) return null;
    try {
      const secret = this.config.getOrThrow<string>('JWT_REFRESH_SECRET');
      const payload = jwt.verify(token, secret) as unknown as RefreshPayload;
      if (typeof payload?.sub === 'number' && Number.isFinite(payload.sub)) {
        return payload.sub;
      }
      return null;
    } catch {
      return null;
    }
  }
}
