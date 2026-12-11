import { Body, Controller, Get, Module, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { DatabaseService } from '../../common/db/database.module.js';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { Roles, RolesGuard } from '../../common/guards/roles.guard.js';

@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles('super_admin', 'operations_manager', 'security_admin')
export class AdminController {
  constructor(private readonly db: DatabaseService) {}

  @Get('settings')
  async getSettings() {
    const res = await this.db.query(`SELECT key, value_json AS "value", description, is_public AS "isPublic" FROM application_settings ORDER BY key ASC`);
    return { settings: res.rows };
  }

  @Get('audit-logs')
  @Roles('security_admin', 'super_admin')
  async getAuditLogs() {
    const res = await this.db.query(
      `SELECT id, actor_id AS "actorId", actor_role AS "actorRole", action, resource_type AS "resourceType",
              resource_id AS "resourceId", correlation_id AS "correlationId", created_at AS "createdAt"
       FROM audit_logs ORDER BY created_at DESC LIMIT 100`,
    );
    return { auditLogs: res.rows };
  }

  @Post('emergency-suspension')
  @Roles('super_admin', 'campus_manager')
  async toggleEmergencySuspension(
    @Req() req: Request,
    @Body() body: { campusId: string; suspended: boolean; reason: string },
  ) {
    await this.db.query(
      `UPDATE campuses SET emergency_suspended = $2, suspension_reason = $3 WHERE id = $1`,
      [body.campusId, Boolean(body.suspended), String(body.reason ?? 'Operator action').slice(0, 200)],
    );
    await this.db.query(
      `INSERT INTO audit_logs (actor_id, action, resource_type, resource_id, correlation_id, diff_json)
       VALUES ($1, 'CAMPUS_EMERGENCY_SUSPENSION', 'campus', $2, $3, $4::jsonb)`,
      [
        req.principal!.userId,
        body.campusId,
        (req.headers['x-correlation-id'] as string) ?? 'none',
        JSON.stringify({ suspended: body.suspended, reason: body.reason }),
      ],
    );
    return { updated: true };
  }
}

@Module({ controllers: [AdminController] })
export class AdminModule {}
