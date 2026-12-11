import { Controller, ForbiddenException, Get, Module, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { DatabaseService } from '../../common/db/database.module.js';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { Roles, RolesGuard } from '../../common/guards/roles.guard.js';

@Controller('partners')
@UseGuards(AuthGuard, RolesGuard)
@Roles('canteen_operator', 'canteen_manager', 'operations_manager', 'super_admin')
export class PartnersController {
  constructor(private readonly db: DatabaseService) {}

  @Get(':partnerId/orders')
  async listPartnerOrders(@Req() req: Request, @Param('partnerId') partnerId: string) {
    // Enforce partner-specific tenant isolation unless operations/super_admin
    const isAdminOrOps = req.principal!.roles.some((r: string) => r === 'operations_manager' || r === 'super_admin');
    if (!isAdminOrOps && req.principal!.partnerScopeId !== partnerId) {
      throw new ForbiddenException({ code: 'CROSS_PARTNER_DENIED', message: 'Cannot access another partner orders.' });
    }

    const res = await this.db.query(
      `SELECT fg.id AS "fulfillmentGroupId", fg.order_id AS "orderId", o.order_number AS "orderNumber",
              fg.fulfillment_status AS "fulfillmentStatus", fg.subtotal_paise AS "subtotalPaise",
              fg.commission_paise AS "commissionPaise", fg.partner_net_paise AS "partnerNetPaise",
              fg.prep_deadline_at AS "prepDeadlineAt", fg.created_at AS "createdAt"
       FROM fulfillment_groups fg
       JOIN orders o ON o.id = fg.order_id
       WHERE fg.partner_id = $1 AND o.payment_status = 'CAPTURED'
       ORDER BY fg.created_at DESC LIMIT 50`,
      [partnerId],
    );
    return { orders: res.rows };
  }

  @Post(':partnerId/orders/:fgId/accept')
  async acceptOrder(@Req() req: Request, @Param('partnerId') partnerId: string, @Param('fgId') fgId: string) {
    if (!req.principal!.roles.includes('super_admin') && req.principal!.partnerScopeId !== partnerId) {
      throw new ForbiddenException({ code: 'CROSS_PARTNER_DENIED', message: 'Cannot accept another partner order.' });
    }
    await this.db.query(
      `UPDATE fulfillment_groups
       SET fulfillment_status = 'PACKING_OR_PREPARING',
           prep_deadline_at = NOW() + INTERVAL '15 minutes'
       WHERE id = $1 AND partner_id = $2 AND fulfillment_status = 'PENDING'`,
      [fgId, partnerId],
    );
    return { accepted: true };
  }

  @Post(':partnerId/orders/:fgId/ready')
  async markReady(@Req() req: Request, @Param('partnerId') partnerId: string, @Param('fgId') fgId: string) {
    if (!req.principal!.roles.includes('super_admin') && req.principal!.partnerScopeId !== partnerId) {
      throw new ForbiddenException({ code: 'CROSS_PARTNER_DENIED', message: 'Cannot update another partner order.' });
    }
    await this.db.query(
      `UPDATE fulfillment_groups
       SET fulfillment_status = 'READY_FOR_PICKUP', ready_at = NOW()
       WHERE id = $1 AND partner_id = $2 AND fulfillment_status IN ('ACCEPTED', 'PACKING_OR_PREPARING')`,
      [fgId, partnerId],
    );
    return { ready: true };
  }
}

@Module({ controllers: [PartnersController] })
export class PartnersModule {}
