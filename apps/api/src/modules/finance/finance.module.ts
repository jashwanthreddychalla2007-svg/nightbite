import { Body, Controller, Get, Module, Param, Post, Req, UseGuards } from '@nestjs/common';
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

  @Get('ledger')
  async listLedgerEntries() {
    const res = await this.db.query(
      `SELECT lt.reference_type AS "referenceType", lt.description, lt.posted_at AS "postedAt",
              la.code AS "accountCode", la.name AS "accountName", le.entry_side AS "side", le.amount_paise AS "amountPaise"
       FROM ledger_entries le
       JOIN ledger_transactions lt ON lt.id = le.transaction_id
       JOIN ledger_accounts la ON la.id = le.account_id
       ORDER BY lt.posted_at DESC, le.entry_side ASC
       LIMIT 100`,
    );
    return { entries: res.rows };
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

  @Post('settlements/generate')
  async generateWeeklySettlement(@Body() body: { partnerId: string; periodStart: string; periodEnd: string }) {
    return this.db.withTransaction(async (client) => {
      const eligible = await client.query<{ id: string; subtotal_paise: string; commission_paise: string; partner_net_paise: string }>(
        `SELECT fg.id, fg.subtotal_paise, fg.commission_paise, fg.partner_net_paise
         FROM fulfillment_groups fg
         JOIN orders o ON o.id = fg.order_id
         LEFT JOIN settlement_items si ON si.fulfillment_group_id = fg.id
         WHERE fg.partner_id = $1
           AND o.order_status = 'DELIVERED'
           AND o.payment_status = 'CAPTURED'
           AND si.id IS NULL
           AND o.delivered_at BETWEEN $2::timestamptz AND $3::timestamptz
         FOR UPDATE OF fg`,
        [body.partnerId, body.periodStart, body.periodEnd],
      );

      if (eligible.rowCount === 0) {
        return { generated: false, reason: 'NO_UNSETTLED_DELIVERED_GROUPS' };
      }

      const gross = eligible.rows.reduce((s, r) => s + Number(r.subtotal_paise), 0);
      const comm = eligible.rows.reduce((s, r) => s + Number(r.commission_paise), 0);
      const net = eligible.rows.reduce((s, r) => s + Number(r.partner_net_paise), 0);
      const stlNum = `STL-${Date.now().toString().slice(-7)}`;

      const stlRes = await client.query<{ id: string }>(
        `INSERT INTO settlements (settlement_number, partner_id, period_start, period_end, gross_sales_paise, commission_paise, net_payout_paise, status)
         VALUES ($1, $2, $3::timestamptz, $4::timestamptz, $5, $6, $7, 'PENDING_APPROVAL')
         RETURNING id`,
        [stlNum, body.partnerId, body.periodStart, body.periodEnd, gross, comm, net],
      );
      const settlementId = stlRes.rows[0]!.id;

      for (const item of eligible.rows) {
        await client.query(
          `INSERT INTO settlement_items (settlement_id, fulfillment_group_id, gross_paise, commission_paise, net_paise)
           VALUES ($1, $2, $3, $4, $5)`,
          [settlementId, item.id, Number(item.subtotal_paise), Number(item.commission_paise), Number(item.partner_net_paise)],
        );
      }
      return { generated: true, settlementId, settlementNumber: stlNum, netPayoutPaise: net };
    });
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

  @Post('settlements/:settlementId/mark-paid')
  async markSettlementPaid(@Param('settlementId') settlementId: string, @Body() body: { payoutUtr: string }) {
    await this.db.query(
      `UPDATE settlements SET status = 'PAID', payout_utr = $2, paid_at = NOW()
       WHERE id = $1 AND status = 'APPROVED'`,
      [settlementId, String(body.payoutUtr).slice(0, 64)],
    );
    return { paid: true };
  }
}

@Module({ controllers: [FinanceController] })
export class FinanceModule {}
