import { Controller, Get, Module, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { DatabaseService } from '../../common/db/database.module.js';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { Roles, RolesGuard } from '../../common/guards/roles.guard.js';

@Controller('inventory')
@UseGuards(AuthGuard, RolesGuard)
@Roles('inventory_operator', 'operations_manager', 'super_admin')
export class InventoryController {
  constructor(private readonly db: DatabaseService) {}

  @Get('balances')
  async listBalances(@Query('warehouseId') warehouseId?: string) {
    const res = await this.db.query(
      `SELECT ib.warehouse_id AS "warehouseId", ib.variant_id AS "variantId",
              ci.sku, ci.name, pv.label AS "variantLabel",
              ib.quantity_on_hand AS "quantityOnHand",
              ib.quantity_reserved AS "quantityReserved",
              ib.quantity_sellable AS "quantitySellable",
              ib.reorder_threshold AS "reorderThreshold"
       FROM inventory_balances ib
       JOIN product_variants pv ON pv.id = ib.variant_id
       JOIN catalog_items ci ON ci.id = pv.catalog_item_id
       WHERE ($1::uuid IS NULL OR ib.warehouse_id = $1::uuid)
       ORDER BY ib.quantity_sellable ASC`,
      [warehouseId ?? null],
    );
    return { balances: res.rows };
  }

  @Get('batches/expiring')
  async listExpiringBatches() {
    const res = await this.db.query(
      `SELECT b.id, b.batch_code AS "batchCode", ci.name, b.expiry_date AS "expiryDate",
              b.quantity_available AS "quantityAvailable", b.status
       FROM inventory_batches b
       JOIN product_variants pv ON pv.id = b.variant_id
       JOIN catalog_items ci ON ci.id = pv.catalog_item_id
       WHERE b.status = 'ACTIVE' AND b.quantity_available > 0
       ORDER BY b.expiry_date ASC LIMIT 50`,
    );
    return { batches: res.rows };
  }

  @Post('batches/:batchId/quarantine')
  async quarantineBatch(@Req() req: Request, @Param('batchId') batchId: string) {
    await this.db.query(`UPDATE inventory_batches SET status = 'QUARANTINED' WHERE id = $1`, [batchId]);
    await this.db.query(
      `INSERT INTO audit_logs (actor_id, action, resource_type, resource_id, correlation_id)
       VALUES ($1, 'BATCH_QUARANTINED', 'inventory_batch', $2, $3)`,
      [req.principal!.userId, batchId, (req.headers['x-correlation-id'] as string) ?? 'none'],
    );
    return { quarantined: true };
  }
}

@Module({ controllers: [InventoryController] })
export class InventoryModule {}
