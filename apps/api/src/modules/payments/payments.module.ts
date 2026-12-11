import { BadRequestException, Body, Controller, Headers, HttpCode, Module, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { refundRequestSchema } from '@nightbite/validation';
import { DatabaseService } from '../../common/db/database.module.js';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { Roles, RolesGuard } from '../../common/guards/roles.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Signed payment webhook handler (Razorpay / Cashfree / Sandbox).
   * Never trusts client payment callbacks; verifies HMAC-SHA256 & enforces replay idempotency.
   */
  @Post('webhooks/:provider')
  @HttpCode(200)
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-razorpay-signature') rzpSig?: string,
    @Headers('x-webhook-signature') cfSig?: string,
    @Headers('x-webhook-event-id') eventIdHeader?: string,
  ) {
    const provider = req.params.provider;
    const rawBody = req.rawBody?.toString('utf8') ?? JSON.stringify(req.body);

    if (provider === 'razorpay') {
      const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? '';
      if (!secret || !rzpSig || !this.verifyHmacHex(rawBody, secret, rzpSig)) {
        throw new UnauthorizedException({ code: 'INVALID_WEBHOOK_SIGNATURE', message: 'Webhook signature invalid.' });
      }
    } else if (provider === 'cashfree') {
      const secret = process.env.CASHFREE_WEBHOOK_SECRET ?? '';
      if (!secret || !cfSig || !this.verifyHmacBase64(rawBody, secret, cfSig)) {
        throw new UnauthorizedException({ code: 'INVALID_WEBHOOK_SIGNATURE', message: 'Webhook signature invalid.' });
      }
    } else if (provider === 'sandbox_mock') {
      if (process.env.NODE_ENV === 'production' || process.env.ALLOW_TEST_PAYMENT_SIMULATION !== 'true') {
        throw new UnauthorizedException({ code: 'SANDBOX_DISABLED', message: 'Sandbox simulation disabled.' });
      }
    } else {
      throw new BadRequestException({ code: 'UNSUPPORTED_PROVIDER', message: 'Unsupported payment provider.' });
    }

    const payload = req.body as {
      eventId?: string;
      event?: string;
      providerOrderId?: string;
      providerPaymentId?: string;
      amountPaise?: number;
      currency?: string;
    };

    const providerEventId = eventIdHeader ?? payload.eventId ?? `${provider}:${payload.providerPaymentId ?? Date.now()}`;

    return this.db.withTransaction(async (client) => {
      const dupCheck = await client.query(
        `INSERT INTO webhook_events (provider, provider_event_id, event_type, signature_valid, payload_json)
         VALUES ($1, $2, $3, TRUE, $4::jsonb)
         ON CONFLICT (provider, provider_event_id) DO NOTHING
         RETURNING id`,
        [provider, providerEventId, payload.event ?? 'payment.captured', JSON.stringify(payload)],
      );
      if (dupCheck.rowCount === 0) {
        return { ok: true, deduplicated: true };
      }

      if (payload.event === 'payment.captured' && payload.providerOrderId) {
        const payRes = await client.query<{ id: string; order_id: string; amount_paise: string; status: string }>(
          `SELECT id, order_id, amount_paise, status FROM payments WHERE provider_order_id = $1 FOR UPDATE`,
          [payload.providerOrderId],
        );
        if (payRes.rowCount! > 0) {
          const payment = payRes.rows[0]!;
          if (payload.amountPaise !== undefined && Number(payment.amount_paise) !== payload.amountPaise) {
            throw new BadRequestException({ code: 'AMOUNT_MISMATCH', message: 'Captured amount does not match order amount.' });
          }

          if (payment.status !== 'CAPTURED') {
            await client.query(
              `UPDATE payments SET status = 'CAPTURED', provider_payment_id = COALESCE($2, provider_payment_id), captured_at = NOW() WHERE id = $1`,
              [payment.id, payload.providerPaymentId ?? null],
            );
            await client.query(
              `UPDATE orders SET payment_status = 'CAPTURED', order_status = 'CONFIRMED', confirmed_at = NOW() WHERE id = $1`,
              [payment.order_id],
            );
            await client.query(
              `UPDATE inventory_reservations SET status = 'COMMITTED', updated_at = NOW() WHERE order_id = $1 AND status = 'RESERVED'`,
              [payment.order_id],
            );
            await client.query(
              `UPDATE carts c SET status = 'CONVERTED' FROM orders o WHERE o.id = $1 AND c.user_id = o.customer_id AND c.status = 'ACTIVE'`,
              [payment.order_id],
            );
            await client.query(
              `INSERT INTO order_status_history (order_id, from_status, to_status, reason)
               VALUES ($1, 'PAYMENT_PENDING', 'CONFIRMED', 'Verified payment webhook received')`,
              [payment.order_id],
            );
            await client.query(
              `INSERT INTO outbox_events (aggregate_type, aggregate_id, event_type, payload_json)
               VALUES ('order', $1, 'ORDER_CONFIRMED', $2::jsonb)`,
              [payment.order_id, JSON.stringify({ orderId: payment.order_id, paymentId: payment.id })],
            );
          }
        }
      }

      await client.query(`UPDATE webhook_events SET processed = TRUE WHERE provider = $1 AND provider_event_id = $2`, [
        provider, providerEventId,
      ]);

      return { ok: true, processed: true };
    });
  }

  @Post('refunds')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('support_agent', 'operations_manager', 'finance_manager', 'super_admin')
  async requestRefund(
    @Req() req: Request,
    @Body(new ZodValidationPipe(refundRequestSchema)) body: ReturnType<typeof refundRequestSchema.parse>,
  ) {
    const res = await this.db.query<{ id: string }>(
      `INSERT INTO refunds (order_id, payment_id, refund_type, amount_paise, reason, requested_by, idempotency_key)
       SELECT o.id, p.id, $2, $3, $4, $5, $6
       FROM orders o JOIN payments p ON p.order_id = o.id AND p.status = 'CAPTURED'
       WHERE o.id = $1 AND $3 <= p.amount_paise
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING id`,
      [body.orderId, body.refundType, body.amountPaise, body.reason, req.principal!.userId, body.idempotencyKey],
    );
    if (res.rowCount === 0) {
      throw new BadRequestException({ code: 'REFUND_INVALID', message: 'No eligible captured payment found or amount exceeds limit.' });
    }
    return { refundId: res.rows[0]!.id, status: 'PENDING_APPROVAL' };
  }

  private verifyHmacHex(payload: string, secret: string, signatureHex: string): boolean {
    const expected = createHmac('sha256', secret).update(payload).digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signatureHex, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  private verifyHmacBase64(payload: string, secret: string, signatureB64: string): boolean {
    const expected = createHmac('sha256', secret).update(payload).digest('base64');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signatureB64, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  }
}

@Module({ controllers: [PaymentsController] })
export class PaymentsModule {}
