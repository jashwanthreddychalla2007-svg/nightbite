import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly hits = new Map<string, number[]>();

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const key = `${req.ip ?? 'unknown'}:${req.route?.path ?? req.path}`;
    const now = Date.now();
    const windowMs = 60_000;
    const limit = 60;

    const existing = (this.hits.get(key) ?? []).filter((ts) => now - ts < windowMs);
    if (existing.length >= limit) {
      throw new HttpException(
        { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests. Please wait a moment and try again.' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    existing.push(now);
    this.hits.set(key, existing);
    return true;
  }
}
