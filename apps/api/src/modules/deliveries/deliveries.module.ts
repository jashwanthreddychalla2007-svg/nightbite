import { BadRequestException, Body, Controller, Get, Module, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { verifyDeliveryOtpSchema } from '@nightbite/validation';
import { DatabaseService } from '../../common/db/database.module.js';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { Roles, RolesGuard } from '../../common/guards/roles.guard.js';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';

@Controller('deliveries')
@UseGuards(AuthGuard, RolesGuard)
export class DeliveriesController {
  constructor(private readonly db: DatabaseService) {}

  @Post('orders/:orderId/assign')
  @Roles('operations_manager', 'super_admin')
  async assignRider(@Param('orderId') orderId: string, @Body() body: { riderId: string }) {
    return this.db.withTransaction(async (client) => {
      const orderRes = await client.query<{ delivery_location_id: string }>(
        `SELECT delivery_location_id FROM orders WHERE id = $1 AND payment_status = 'CAPTURED'`,
        [orderId],
      );
      if (orderRes.rowCount === 0) {
        throw new NotFoundException({ code: 'ORDER_NOT_ELIGIBLE', message: 'Paid order not found.' });
      }
      const delRes = await client.query<{ id: string }>(
        `INSERT INTO deliveries (order_id, rider_id, delivery_location_id, delivery_status, assigned_at, pii_access_expires_at)
         VALUES ($1, $2, $3, 'ASSIGNED', NOW(), NOW() + INTERVAL '2 hours')
         ON CONFLICT (order_id) DO UPDATE SET rider_id = EXCLUDED.rider_id, delivery_status = 'ASSIGNED', assigned_at = NOW()
         RETURNING id`,
        [orderId, body.riderId, orderRes.rows[0]!.delivery_location_id],
      );
      await client.query(`INSERT INTO delivery_events (delivery_id, event_type, notes) VALUES ($1, 'RIDER_ASSIGNED', 'Assigned by operations')`, [
        delRes.rows[0]!.id,
      ]);
      return { deliveryId: delRes.rows[0]!.id, assigned: true };
    });
  }

  @Get('rider/assigned')
  @Roles('rider', 'operations_manager', 'super_admin')
  async getAssignedDeliveries(@Req() req: Request) {
    const res = await this.db.query(
      `SELECT d.id, d.order_id AS "orderId", o.order_number AS "orderNumber",
              d.delivery_status AS "deliveryStatus", dl.label AS "handoverLabel",
              dl.handover_instructions AS "handoverInstructions",
              CASE
                WHEN d.delivery_status IN ('DELIVERED', 'FAILED') OR d.pii_access_expires_at < NOW()
                THEN 'REDACTED'
                ELSE left(p.full_name, 1) || '***'
              END AS "maskedCustomerName"
       FROM deliveries d
       JOIN riders r ON r.id = d.rider_id
       JOIN orders o ON o.id = d.order_id
       JOIN profiles p ON p.id = o.customer_id
       JOIN delivery_locations dl ON dl.id = d.delivery_location_id
       WHERE r.user_id = $1
         AND d.delivery_status NOT IN ('DELIVERED', 'FAILED')
       ORDER BY d.created_at ASC`,
      [req.principal!.userId],
    );
    return { deliveries: res.rows };
  }

  @Get('rider/earnings')
  @Roles('rider', 'operations_manager', 'super_admin')
  async getRiderEarnings(@Req() req: Request) {
    const res = await this.db.query(
      `SELECT COUNT(*) FILTER (WHERE d.delivery_status = 'DELIVERED')::int AS "completedCount",
              COALESCE(SUM(d.rider_payout_paise) FILTER (WHERE d.delivery_status = 'DELIVERED'), 0)::bigint AS "totalEarningsPaise"
       FROM deliveries d
       JOIN riders r ON r.id = d.rider_id
       WHERE r.user_id = $1`,
      [req.principal!.userId],
    );
    return { earnings: res.rows[0] };
  }

  @Post(':deliveryId/pickup')
  @Roles('rider', 'operations_manager', 'super_admin')
  async confirmPickup(@Req() req: Request, @Param('deliveryId') deliveryId: string) {
    const res = await this.db.query<{ order_id: string }>(
      `UPDATE deliveries SET delivery_status = 'OUT_FOR_DELIVERY', picked_up_at = NOW()
       WHERE id = $1 AND delivery_status IN ('ASSIGNED', 'PICKING_UP')
       RETURNING order_id`,
      [deliveryId],
    );
    if (res.rowCount! > 0) {
      await this.db.query(`UPDATE orders SET order_status = 'OUT_FOR_DELIVERY' WHERE id = $1`, [res.rows[0]!.order_id]);
      await this.db.query(
        `INSERT INTO delivery_events (delivery_id, event_type, created_by) VALUES ($1, 'PICKUP_CONFIRMED', $2)`,
        [deliveryId, req.principal!.userId],
      );
    }
    return { outForDelivery: true };
  }

  @Post(':deliveryId/fail')
  @Roles('rider', 'operations_manager', 'super_admin')
  async reportFailure(@Req() req: Request, @Param('deliveryId') deliveryId: string, @Body() body: { reason: string }) {
    await this.db.query(
      `UPDATE deliveries SET delivery_status = 'FAILED', failure_reason = $2, pii_access_expires_at = NOW() WHERE id = $1`,
      [deliveryId, String(body.reason ?? 'Customer unreachable at handover').slice(0, 200)],
    );
    await this.db.query(
      `INSERT INTO delivery_events (delivery_id, event_type, notes, created_by) VALUES ($1, 'DELIVERY_FAILED', $2, $3)`,
      [deliveryId, String(body.reason ?? '').slice(0, 200), req.principal!.userId],
    );
    return { failed: true };
  }

  @Post(':deliveryId/issue-otp')
  @Roles('rider', 'operations_manager', 'super_admin')
  async issueHandoverOtp(@Param('deliveryId') deliveryId: string) {
    const otp = String(randomInt(100000, 999999));
    const secret = process.env.DELIVERY_OTP_HMAC_SECRET ?? 'dev-only-otp-hmac-secret-change-me';
    const otpHash = createHmac('sha256', secret).update(`${deliveryId}:${otp}`).digest('hex');

    await this.db.query(
      `INSERT INTO delivery_verifications (delivery_id, otp_hmac_sha256, attempts_count, expires_at)
       VALUES ($1, $2, 0, NOW() + INTERVAL '15 minutes')
       ON CONFLICT (delivery_id) DO UPDATE
       SET otp_hmac_sha256 = EXCLUDED.otp_hmac_sha256, attempts_count = 0, expires_at = EXCLUDED.expires_at, verified_at = NULL`,
      [deliveryId, otpHash],
    );

    await this.db.query(
      `INSERT INTO outbox_events (aggregate_type, aggregate_id, event_type, payload_json)
       VALUES ('delivery', $1, 'DELIVERY_OTP_ISSUED', $2::jsonb)`,
      [deliveryId, JSON.stringify({ deliveryId, expiresInMinutes: 15 })],
    );

    return { issued: true, expiresInMinutes: 15 };
  }

  @Post(':deliveryId/verify-otp')
  @Roles('rider', 'operations_manager', 'super_admin')
  @UseGuards(RateLimitGuard)
  async verifyHandoverOtp(
    @Req() req: Request,
    @Param('deliveryId') deliveryId: string,
    @Body(new ZodValidationPipe(verifyDeliveryOtpSchema)) body: ReturnType<typeof verifyDeliveryOtpSchema.parse>,
  ) {
    return this.db.withTransaction(async (client) => {
      const verRes = await client.query<{
        otp_hmac_sha256: string;
        attempts_count: number;
        max_attempts: number;
        expires_at: Date;
        verified_at: Date | null;
      }>(
        `SELECT otp_hmac_sha256, attempts_count, max_attempts, expires_at, verified_at
         FROM delivery_verifications WHERE delivery_id = $1 FOR UPDATE`,
        [deliveryId],
      );
      if (verRes.rowCount === 0) {
        throw new NotFoundException({ code: 'OTP_NOT_ISSUED', message: 'Handover OTP has not been issued.' });
      }
      const ver = verRes.rows[0]!;
      if (ver.verified_at) {
        throw new BadRequestException({ code: 'ALREADY_DELIVERED', message: 'Delivery already verified.' });
      }
      if (ver.attempts_count >= ver.max_attempts) {
        throw new BadRequestException({ code: 'OTP_ATTEMPTS_EXCEEDED', message: 'Maximum OTP attempts exceeded.' });
      }
      if (new Date(ver.expires_at).getTime() < Date.now()) {
        throw new BadRequestException({ code: 'OTP_EXPIRED', message: 'Handover OTP has expired.' });
      }

      const secret = process.env.DELIVERY_OTP_HMAC_SECRET ?? 'dev-only-otp-hmac-secret-change-me';
      const candidateHash = createHmac('sha256', secret).update(`${deliveryId}:${body.otp}`).digest('hex');
      const valid = timingSafeEqual(Buffer.from(candidateHash, 'utf8'), Buffer.from(ver.otp_hmac_sha256, 'utf8'));

      if (!valid) {
        await client.query(`UPDATE delivery_verifications SET attempts_count = attempts_count + 1 WHERE delivery_id = $1`, [deliveryId]);
        throw new BadRequestException({ code: 'INVALID_OTP', message: 'Incorrect handover OTP.' });
      }

      await client.query(`UPDATE delivery_verifications SET verified_at = NOW() WHERE delivery_id = $1`, [deliveryId]);
      const delRes = await client.query<{ order_id: string }>(
        `UPDATE deliveries
         SET delivery_status = 'DELIVERED', delivered_at = NOW(), pii_access_expires_at = NOW()
         WHERE id = $1
         RETURNING order_id`,
        [deliveryId],
      );
      if (delRes.rowCount! > 0) {
        const orderId = delRes.rows[0]!.order_id;
        await client.query(`UPDATE orders SET order_status = 'DELIVERED', delivered_at = NOW() WHERE id = $1`, [orderId]);
        await client.query(
          `INSERT INTO order_status_history (order_id, from_status, to_status, changed_by, reason)
           VALUES ($1, 'OUT_FOR_DELIVERY', 'DELIVERED', $2, 'Handover OTP verified')`,
          [orderId, req.principal!.userId],
        );
      }

      return { delivered: true };
    });
  }
}

@Module({ controllers: [DeliveriesController] })
export class DeliveriesModule {}
