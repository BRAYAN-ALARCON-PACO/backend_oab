import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';

@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Record<string, unknown>): Promise<string> {
    const request = req as unknown as Request;
    const ip =
      (typeof request.ip === 'string' && request.ip) ||
      request.socket?.remoteAddress ||
      'unknown';

    if (this.esLogin(request)) {
      const body = request.body as { username?: string } | undefined;
      const username =
        typeof body?.username === 'string'
          ? body.username.trim().toLowerCase()
          : '';
      return Promise.resolve(`${ip}:${username}`);
    }

    return Promise.resolve(ip);
  }

  private esLogin(request: Request): boolean {
    if (request.method?.toUpperCase() !== 'POST') {
      return false;
    }
    const path = request.path ?? request.url ?? '';
    return path.endsWith('/auth/login') || path.endsWith('/auth/login/');
  }
}
