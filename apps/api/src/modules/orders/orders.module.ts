import { BadRequestException, Controller, Get, Module, NotFoundException, Param, Post, Body, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { randomUUID } from 'node:crypto';
import { checkoutCreateOrderSchema } from '@nightbite/validation';
import { calculateAuthoritativeOrderTotals, calculatePartnerCommissionSplit } from '@nightbite/business-rules';
import type { CartItemInput } from '@nightbite/domain-types';
import { DatabaseService } from '../../common/db/database.module.js';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';

@Controller('orders')
@UseGuards(AuthGuard)
export class OrdersController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  async listMyOrders(@Req() req: Request) {
    const res = await this.db.query(
      `SELECT id, order_number AS "orderNumber", order_status AS "orderStatus",
              payment_status AS "paymentStatus", subtotal_paise AS "subtotalPaise",
              discount_paise AS "discountPaise", tax_paise AS "taxPaise",
              delivery_fee_paise AS "deliveryFeePaise", total_payable_paise AS "totalPayablePaise",
              estimated_delivery_start AS "estimatedDeliveryStart",
              estimated_delivery_end AS "estimatedDeliveryEnd",
              created_at AS "createdAt"
       FROM orders
       WHERE customer_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [req.principal!.userId],
    );
    return { orders: res.rows };
  }

  @Get(':orderId')
  async getOrder(@Req() req: Request, @Param('orderId') orderId: string) {
    // BOLA protection: enforces customer_id = req.principal.userId
    const orderRes = await this.db.query(
      `SELECT o.*, dl.label AS "deliveryLocationLabel", dl.handover_instructions AS "handoverInstructions"
       FROM orders o
       JOIN delivery_locations dl ON dl.id = o.delivery_location_id
       WHERE o.id = $1 AND o.customer_id = $2`,
      [orderId, req.principal!.userId],
    );
    if (orderRes.rowCount === 0) {
      throw new NotFoundException({ code: 'ORDER_NOT_FOUND', message: 'Order not found.' });
    }
    const itemsRes = await this.db.query(
      `SELECT * FROM order_items WHERE order_id = $1`,
      [orderId],
    );
    const historyRes = await this.db.query(
      `SELECT from_status AS "fromStatus", to_status AS "toStatus", reason, created_at AS "createdAt"
       FROM order_status_history WHERE order_id = $1 ORDER BY created_at ASC`,
      [orderId],
    );
    return {
      order: orderRes.rows[0],
      items: itemsRes.rows,
      timeline: historyRes.rows,
    };
  }

  @Post('checkout')
  @UseGuards(RateLimitGuard)
  async checkout(
    @Req() req: Request,
    @Body(new ZodValidationPipe(checkoutCreateOrderSchema)) body: ReturnType<typeof checkoutCreateOrderSchema.parse>,
  ) {
    const userId = req.principal!.userId;
    return this.db.withTransaction(async (client) => {
      // 1. Idempotency check
      const existingIdem = await client.query<{ response_body: unknown }>(
        `SELECT response_body FROM idempotency_keys WHERE key = $1 AND scope = $2`,
        [body.idempotencyKey, `checkout:${userId}`],
      );
      if (existingIdem.rowCount! > 0 && existingIdem.rows[0]?.response_body) {
        return existingIdem.rows[0].response_body;
      }

      // 2. Serviceability & delivery fee validation (server-authoritative)
      const locRes = await client.query<{
        delivery_fee_paise: string;
        min_order_paise: string;
        estimated_delivery_min_minutes: number;
        estimated_delivery_max_minutes: number;
        emergency_suspended: boolean;
      }>(
        `SELECT sz.delivery_fee_paise, sz.min_order_paise, sz.estimated_delivery_min_minutes,
                sz.estimated_delivery_max_minutes, c.emergency_suspended
         FROM delivery_locations dl
         JOIN service_zones sz ON sz.id = dl.service_zone_id
         JOIN campuses c ON c.id = dl.campus_id
         JOIN hostels h ON h.id = dl.hostel_id
         WHERE dl.id = $1 AND dl.campus_id = $2 AND dl.hostel_id = $3
           AND dl.is_approved = TRUE AND dl.is_active = TRUE AND h.is_serviceable = TRUE AND c.is_active = TRUE`,
        [body.deliveryLocationId, body.campusId, body.hostelId],
      );
      if (locRes.rowCount === 0 || locRes.rows[0]!.emergency_suspended) {
        throw new BadRequestException({ code: 'LOCATION_NOT_SERVICEABLE', message: 'Selected hostel delivery point is currently unavailable.' });
      }
      const loc = locRes.rows[0]!;

      // 3. Load active cart & authoritative catalog pricing
      const cartRes = await client.query<{ id: string }>(
        `SELECT id FROM carts WHERE user_id = $1 AND status = 'ACTIVE' LIMIT 1 FOR UPDATE`,
        [userId],
      );
      if (cartRes.rowCount === 0) {
        throw new BadRequestException({ code: 'EMPTY_CART', message: 'Your cart is empty.' });
      }
      const cartId = cartRes.rows[0]!.id;

      const itemsRes = await client.query<{
        variant_id: string;
        seller_id: string;
        partner_id: string | null;
        fulfillment_source: 'NIGHTBITE_STOCK' | 'CANTEEN_FRESH';
        name: string;
        variant_label: string;
        quantity: number;
        selling_price_paise: string;
        mrp_paise: string;
        gst_rate_bps: number;
        tax_classification: 'PACKAGED_GOODS_GST' | 'ECO_SEC_9_5_RESTAURANT' | 'EXEMPT';
      }>(
        `SELECT ci.variant_id, cat.seller_id, p.id AS partner_id, cat.fulfillment_source, cat.name,
                pv.label AS variant_label, ci.quantity, pv.selling_price_paise, pv.mrp_paise,
                cat.gst_rate_bps, cat.tax_classification
         FROM cart_items ci
         JOIN product_variants pv ON pv.id = ci.variant_id AND pv.is_active = TRUE
         JOIN catalog_items cat ON cat.id = pv.catalog_item_id AND cat.publication_status = 'PUBLISHED'
         LEFT JOIN partners p ON p.seller_id = cat.seller_id
         WHERE ci.cart_id = $1`,
        [cartId],
      );

      const items: CartItemInput[] = itemsRes.rows.map((r) => ({
        variantId: r.variant_id,
        sellerId: r.seller_id,
        partnerId: r.partner_id,
        fulfillmentSource: r.fulfillment_source,
        title: r.name,
        quantity: r.quantity,
        unitPricePaise: Number(r.selling_price_paise),
        mrpPaise: Number(r.mrp_paise),
        gstRateBps: r.gst_rate_bps,
        taxClassification: r.tax_classification,
      }));

      const pricing = calculateAuthoritativeOrderTotals({
        items,
        deliveryFeePaise: Number(loc.delivery_fee_paise),
        discountPaise: 0,
      });

      if (pricing.subtotalPaise < Number(loc.min_order_paise)) {
        throw new BadRequestException({ code: 'MIN_ORDER_NOT_MET', message: 'Minimum order value not met for selected zone.' });
      }

      const orderId = randomUUID();
      const orderNumber = `NB-${Date.now().toString().slice(-8)}-${Math.floor(100 + Math.random() * 900)}`;

      // 4. Create pending order
      await client.query(
        `INSERT INTO orders (
           id, order_number, customer_id, campus_id, hostel_id, delivery_location_id,
           order_status, payment_status, subtotal_paise, discount_paise, tax_paise,
           delivery_fee_paise, total_payable_paise, coupon_code, customer_note,
           estimated_delivery_start, estimated_delivery_end
         ) VALUES (
           $1, $2, $3, $4, $5, $6,
           'PAYMENT_PENDING', 'INITIATED', $7, $8, $9,
           $10, $11, $12, $13,
           NOW() + make_interval(mins => $14), NOW() + make_interval(mins => $15)
         )`,
        [
          orderId, orderNumber, userId, body.campusId, body.hostelId, body.deliveryLocationId,
          pricing.subtotalPaise, pricing.discountPaise, pricing.taxPaise,
          pricing.deliveryFeePaise, pricing.totalPayablePaise, body.couponCode ?? null, body.customerNote ?? null,
          loc.estimated_delivery_min_minutes, loc.estimated_delivery_max_minutes,
        ],
      );

      // 5. Atomic FEFO Inventory Reservation for NIGHTBITE_STOCK items + Fulfillment Groups
      const whRes = await client.query<{ id: string }>(
        `SELECT id FROM warehouses WHERE campus_id = $1 AND is_active = TRUE LIMIT 1`,
        [body.campusId],
      );
      const warehouseId = whRes.rows[0]?.id ?? null;

      const groupsBySeller = new Map<string, typeof itemsRes.rows>();
      for (const row of itemsRes.rows) {
        const list = groupsBySeller.get(row.seller_id) ?? [];
        list.push(row);
        groupsBySeller.set(row.seller_id, list);
      }

      for (const [sellerId, groupRows] of groupsBySeller.entries()) {
        const first = groupRows[0]!;
        const groupSubtotal = groupRows.reduce((s, r) => s + Number(r.selling_price_paise) * r.quantity, 0);
        let commissionBps = 0;
        let commissionPaise = 0;
        let partnerNetPaise = 0;

        if (first.fulfillment_source === 'CANTEEN_FRESH' && first.partner_id) {
          const ruleRes = await client.query<{ commission_bps: number }>(
            `SELECT commission_bps FROM commission_rules WHERE partner_id = $1 ORDER BY effective_from DESC LIMIT 1`,
            [first.partner_id],
          );
          commissionBps = ruleRes.rows[0]?.commission_bps ?? 1200;
          const split = calculatePartnerCommissionSplit(groupSubtotal, commissionBps);
          commissionPaise = split.commissionPaise;
          partnerNetPaise = split.partnerNetPayablePaise;
        }

        const fgRes = await client.query<{ id: string }>(
          `INSERT INTO fulfillment_groups (
             order_id, seller_id, partner_id, warehouse_id, source_type,
             subtotal_paise, commission_bps, commission_paise, partner_net_paise
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
          [
            orderId, sellerId, first.partner_id,
            first.fulfillment_source === 'NIGHTBITE_STOCK' ? warehouseId : null,
            first.fulfillment_source, groupSubtotal, commissionBps, commissionPaise, partnerNetPaise,
          ],
        );
        const fgId = fgRes.rows[0]!.id;

        for (const r of groupRows) {
          if (r.fulfillment_source === 'NIGHTBITE_STOCK' && warehouseId) {
            await client.query(`SELECT * FROM fn_reserve_inventory_fefo($1, $2, $3, $4, 15)`, [
              orderId, warehouseId, r.variant_id, r.quantity,
            ]);
          }
          const lineTotal = Number(r.selling_price_paise) * r.quantity;
          await client.query(
            `INSERT INTO order_items (
               order_id, fulfillment_group_id, variant_id, item_name_snapshot, variant_label_snapshot,
               unit_price_paise, mrp_paise, gst_rate_bps, tax_classification, quantity, line_total_paise
             ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
            [
              orderId, fgId, r.variant_id, r.name, r.variant_label,
              Number(r.selling_price_paise), Number(r.mrp_paise), r.gst_rate_bps, r.tax_classification,
              r.quantity, lineTotal,
            ],
          );
        }
      }

      // 6. Create server-side Payment Intent (15-min expiration)
      const providerOrderId = `${body.paymentProvider}_${orderNumber}`;
      const paymentRes = await client.query<{ id: string }>(
        `INSERT INTO payments (order_id, provider, provider_order_id, amount_paise, status, idempotency_key, expires_at)
         VALUES ($1, $2, $3, $4, 'CREATED', $5, NOW() + INTERVAL '15 minutes')
         RETURNING id`,
        [orderId, body.paymentProvider, providerOrderId, pricing.totalPayablePaise, body.idempotencyKey],
      );

      await client.query(
        `INSERT INTO order_status_history (order_id, from_status, to_status, changed_by, reason)
         VALUES ($1, NULL, 'PAYMENT_PENDING', $2, 'Order created; awaiting payment verification')`,
        [orderId, userId],
      );

      const responsePayload = {
        orderId,
        orderNumber,
        paymentId: paymentRes.rows[0]!.id,
        providerOrderId,
        provider: body.paymentProvider,
        amountPaise: pricing.totalPayablePaise,
        currency: 'INR',
        pricing,
        testMode: process.env.PAYMENT_MODE !== 'live',
      };

      await client.query(
        `INSERT INTO idempotency_keys (key, scope, request_hash, response_status, response_body, locked_until)
         VALUES ($1, $2, $3, 201, $4::jsonb, NOW() + INTERVAL '24 hours')`,
        [body.idempotencyKey, `checkout:${userId}`, orderNumber, JSON.stringify(responsePayload)],
      );

      return responsePayload;
    });
  }
}

@Module({ controllers: [OrdersController] })
export class OrdersModule {}
