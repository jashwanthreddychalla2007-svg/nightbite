import { Controller, Get, Module, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { DatabaseService } from '../../common/db/database.module.js';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { Roles, RolesGuard } from '../../common/guards/roles.guard.js';

@Controller('finance')
@UseGuards(AuthGuard, RolesGuard)
@Roles('finance_manager', 'super_admin')
export class FinanceController {
  constructor(private readonly db: DatabaseService) {}

  @Get('summary')
  async getFinancialSummary() {
    // Strictly separates GMV, owned-stock revenue, partner pass-through liability, commission revenue, delivery fee, and taxes.
    const res = await this.db.query(
      `SELECT
         COUNT(*) FILTER (WHERE payment_status = 'CAPTURED')::int AS "paidOrderCount",
         COALESCE(SUM(total_payable_paise) FILTER (WHERE payment_status = 'CAPTURED'), 0)::bigint AS "gmvPaise",
         COALESCE(SUM(delivery_fee_paise) FILTER (WHERE payment_status = 'CAPTURED'), 0)::bigint AS "deliveryRevenuePaise",
         COALESCE(SUM(tax_paise) FILTER (WHERE payment_status = 'CAPTURED'), 0)::bigint AS "taxCollectedPaise"
       FROM orders`,
    );
    const partnerRes = await this.db.query(
      `SELECT
         COALESCE(SUM(commission_paise), 0)::bigint AS "commissionRevenuePaise",
         COALESCE(SUM(partner_net_paise), 0)::bigint AS "partnerPayablePaise"
       FROM fulfillment_groups fg
       JOIN orders o ON o.id = fg.order_id
       WHERE o.payment_status = 'CAPTURED' AND fg.source_type = 'CANTEEN_FRESH'`,
    );
    return {
      summary: {
        ...res.rows[0],
        ...partnerRes.rows[0],
        note: 'Includes synthetic/test-mode records when PAYMENT_MODE=sandbox.',
      },
    };
  }

  @Get('settlements')
  async listSettlements() {
    const res = await this.db.query(
      `SELECT s.*, p.code AS "partnerCode"
       FROM settlements s JOIN partners p ON p.id = s.partner_id
       ORDER BY s.created_at DESC LIMIT 50`,
    );
    return { settlements: res.rows };
  }

  @Post('settlements/:settlementId/approve')
  async approveSettlement(@Req() req: Request, @Param('settlementId') settlementId: string) {
    await this.db.query(
      `UPDATE settlements SET status = 'APPROVED', approved_by = $2
       WHERE id = $1 AND status IN ('DRAFT', 'PENDING_APPROVAL')`,
      [settlementId, req.principal!.userId],
    );
    await this.db.query(
      `INSERT INTO audit_logs (actor_id, action, resource_type, resource_id, correlation_id)
       VALUES ($1, 'SETTLEMENT_APPROVED', 'settlement', $2, $3)`,
      [req.principal!.userId, settlementId, (req.headers['x-correlation-id'] as string) ?? 'none'],
    );
    return { approved: true };
  }
}

@Module({ controllers: [FinanceController] })
export class FinanceModule {}
