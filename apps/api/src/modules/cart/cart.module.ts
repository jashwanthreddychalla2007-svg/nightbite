import { BadRequestException, Body, Controller, Delete, Get, Module, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { addCartItemSchema } from '@nightbite/validation';
import { validateUnifiedCartSources } from '@nightbite/business-rules';
import type { CartItemInput } from '@nightbite/domain-types';
import { DatabaseService } from '../../common/db/database.module.js';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';

@Controller('cart')
@UseGuards(AuthGuard)
export class CartController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  async getActiveCart(@Req() req: Request) {
    const cartRes = await this.db.query<{ id: string; campus_id: string; hostel_id: string | null; coupon_code: string | null }>(
      `SELECT id, campus_id, hostel_id, coupon_code FROM carts WHERE user_id = $1 AND status = 'ACTIVE' LIMIT 1`,
      [req.principal!.userId],
    );
    if (cartRes.rowCount === 0) {
      return { cart: null, items: [] };
    }
    const cart = cartRes.rows[0]!;
    const itemsRes = await this.db.query(
      `SELECT ci.id, ci.variant_id AS "variantId", ci.quantity, ci.customizations_json AS "customizations",
              pv.selling_price_paise AS "currentPricePaise", ci.snapshot_price_paise AS "snapshotPricePaise",
              cat.name AS "title", cat.fulfillment_source AS "fulfillmentSource",
              s.display_name AS "sellerName"
       FROM cart_items ci
       JOIN product_variants pv ON pv.id = ci.variant_id
       JOIN catalog_items cat ON cat.id = pv.catalog_item_id
       JOIN sellers s ON s.id = ci.seller_id
       WHERE ci.cart_id = $1`,
      [cart.id],
    );
    return { cart, items: itemsRes.rows };
  }

  @Post('items')
  async addItem(
    @Req() req: Request,
    @Body(new ZodValidationPipe(addCartItemSchema)) body: ReturnType<typeof addCartItemSchema.parse>,
  ) {
    return this.db.withTransaction(async (client) => {
      const variantRes = await client.query<{
        variant_id: string;
        seller_id: string;
        partner_id: string | null;
        fulfillment_source: 'NIGHTBITE_STOCK' | 'CANTEEN_FRESH';
        name: string;
        selling_price_paise: string;
        mrp_paise: string;
        gst_rate_bps: number;
        tax_classification: 'PACKAGED_GOODS_GST' | 'ECO_SEC_9_5_RESTAURANT' | 'EXEMPT';
      }>(
        `SELECT pv.id AS variant_id, cat.seller_id, p.id AS partner_id, cat.fulfillment_source, cat.name,
                pv.selling_price_paise, pv.mrp_paise, cat.gst_rate_bps, cat.tax_classification
         FROM product_variants pv
         JOIN catalog_items cat ON cat.id = pv.catalog_item_id
         LEFT JOIN partners p ON p.seller_id = cat.seller_id
         WHERE pv.id = $1 AND cat.publication_status = 'PUBLISHED' AND pv.is_active = TRUE`,
        [body.variantId],
      );
      if (variantRes.rowCount === 0) {
        throw new BadRequestException({ code: 'ITEM_UNAVAILABLE', message: 'Product variant is not available.' });
      }
      const v = variantRes.rows[0]!;

      let cartId: string;
      const existingCart = await client.query<{ id: string }>(
        `SELECT id FROM carts WHERE user_id = $1 AND status = 'ACTIVE' LIMIT 1`,
        [req.principal!.userId],
      );
      if (existingCart.rowCount === 0) {
        const created = await client.query<{ id: string }>(
          `INSERT INTO carts (user_id, campus_id) VALUES ($1, $2) RETURNING id`,
          [req.principal!.userId, body.campusId],
        );
        cartId = created.rows[0]!.id;
      } else {
        cartId = existingCart.rows[0]!.id;
      }

      const existingItemsRes = await client.query<{
        variant_id: string;
        seller_id: string;
        partner_id: string | null;
        fulfillment_source: 'NIGHTBITE_STOCK' | 'CANTEEN_FRESH';
        name: string;
        quantity: number;
        selling_price_paise: string;
        mrp_paise: string;
        gst_rate_bps: number;
        tax_classification: 'PACKAGED_GOODS_GST' | 'ECO_SEC_9_5_RESTAURANT' | 'EXEMPT';
      }>(
        `SELECT ci.variant_id, ci.seller_id, p.id AS partner_id, cat.fulfillment_source, cat.name,
                ci.quantity, pv.selling_price_paise, pv.mrp_paise, cat.gst_rate_bps, cat.tax_classification
         FROM cart_items ci
         JOIN product_variants pv ON pv.id = ci.variant_id
         JOIN catalog_items cat ON cat.id = pv.catalog_item_id
         LEFT JOIN partners p ON p.seller_id = cat.seller_id
         WHERE ci.cart_id = $1`,
        [cartId],
      );

      const candidateItems: CartItemInput[] = existingItemsRes.rows.map((row) => ({
        variantId: row.variant_id,
        sellerId: row.seller_id,
        partnerId: row.partner_id,
        fulfillmentSource: row.fulfillment_source,
        title: row.name,
        quantity: row.quantity,
        unitPricePaise: Number(row.selling_price_paise),
        mrpPaise: Number(row.mrp_paise),
        gstRateBps: row.gst_rate_bps,
        taxClassification: row.tax_classification,
      }));
      candidateItems.push({
        variantId: v.variant_id,
        sellerId: v.seller_id,
        partnerId: v.partner_id,
        fulfillmentSource: v.fulfillment_source,
        title: v.name,
        quantity: body.quantity,
        unitPricePaise: Number(v.selling_price_paise),
        mrpPaise: Number(v.mrp_paise),
        gstRateBps: v.gst_rate_bps,
        taxClassification: v.tax_classification,
      });

      const validation = validateUnifiedCartSources(candidateItems);
      if (!validation.valid) {
        throw new BadRequestException({ code: validation.errorCode, message: validation.message });
      }

      await client.query(
        `INSERT INTO cart_items (cart_id, variant_id, seller_id, quantity, customizations_json, snapshot_price_paise)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6)
         ON CONFLICT (cart_id, variant_id, customizations_json)
         DO UPDATE SET quantity = LEAST(25, cart_items.quantity + EXCLUDED.quantity), snapshot_price_paise = EXCLUDED.snapshot_price_paise`,
        [cartId, v.variant_id, v.seller_id, body.quantity, JSON.stringify(body.customizations), Number(v.selling_price_paise)],
      );

      return { added: true, cartId, pickupPointCount: validation.pickupPointCount };
    });
  }

  @Delete('items/:itemId')
  async removeItem(@Req() req: Request, @Param('itemId') itemId: string) {
    await this.db.query(
      `DELETE FROM cart_items ci
       USING carts c
       WHERE ci.id = $1 AND ci.cart_id = c.id AND c.user_id = $2`,
      [itemId, req.principal!.userId],
    );
    return { removed: true };
  }
}

@Module({ controllers: [CartController] })
export class CartModule {}
