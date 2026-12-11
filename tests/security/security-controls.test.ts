import { describe, expect, it } from 'vitest';
import { createHmac } from 'node:crypto';
import { AuthGuard } from '../../apps/api/src/common/guards/auth.guard.js';
import { RolesGuard } from '../../apps/api/src/common/guards/roles.guard.js';

function signTestJwt(payload: Record<string, unknown>, secret: string): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

describe('Security Controls: JWT, MFA & RBAC Guards', () => {
  it('rejects unauthenticated requests and tampered tokens', () => {
    const guard = new AuthGuard();
    const fakeCtx = (authHeader?: string) =>
      ({
        switchToHttp: () => ({
          getRequest: () => ({ headers: authHeader ? { authorization: authHeader } : {} }),
        }),
      }) as never;

    expect(() => guard.canActivate(fakeCtx())).toThrow();
    expect(() => guard.canActivate(fakeCtx('Bearer invalid.token.sig'))).toThrow();
  });

  it('enforces MFA (aal2) for super_admin and finance_manager', () => {
    const secret = 'dev-only-jwt-secret-change-me';
    const tokenNoMfa = signTestJwt(
      { sub: 'u-1', roles: ['finance_manager'], aal: 'aal1', exp: Math.floor(Date.now() / 1000) + 300 },
      secret,
    );
    const req: Record<string, unknown> = { headers: { authorization: `Bearer ${tokenNoMfa}` } };
    const authGuard = new AuthGuard();
    authGuard.canActivate({ switchToHttp: () => ({ getRequest: () => req }) } as never);

    const reflector = { getAllAndOverride: () => ['finance_manager'] };
    const rolesGuard = new RolesGuard(reflector as never);
    expect(() => rolesGuard.canActivate({
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({ getRequest: () => req }),
    } as never)).toThrow();
  });
});
