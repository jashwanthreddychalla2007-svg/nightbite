import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { RoleCode } from '@nightbite/domain-types';
import type { Request } from 'express';

export const ROLES_METADATA_KEY = 'nightbite_roles';
export const Roles = (...roles: RoleCode[]) => SetMetadata(ROLES_METADATA_KEY, roles);

const MFA_REQUIRED_ROLES = new Set<RoleCode>([
  'canteen_manager',
  'support_agent',
  'operations_manager',
  'finance_manager',
  'campus_manager',
  'security_admin',
  'super_admin',
]);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleCode[] | undefined>(ROLES_METADATA_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const req = context.switchToHttp().getRequest<Request>();
    const principal = req.principal;
    if (!principal) {
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Access denied.' });
    }

    const matchedRole = requiredRoles.find((r) => principal.roles.includes(r));
    if (!matchedRole) {
      throw new ForbiddenException({ code: 'INSUFFICIENT_ROLE', message: 'You do not have permission for this action.' });
    }

    if (MFA_REQUIRED_ROLES.has(matchedRole) && !principal.mfaVerified) {
      throw new ForbiddenException({ code: 'MFA_REQUIRED', message: 'Multi-factor authentication is required for privileged access.' });
    }

    return true;
  }
}
