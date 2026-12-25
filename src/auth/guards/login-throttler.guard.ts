import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';

@Injectable()
export class LoginThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, unknown>): Promise<string> {
    const request = req as unknown as Request;
    const ip =
      (typeof request.ip === 'string' && request.ip) ||
      request.socket?.remoteAddress ||
      'unknown';
    const body = request.body as { username?: string } | undefined;
    const username =
      typeof body?.username === 'string'
        ? body.username.trim().toLowerCase()
        : '';
    return `${ip}:${username}`;
  }
}