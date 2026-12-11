import { Module } from '@nestjs/common';
import { DatabaseModule } from './common/db/database.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { LocationsModule } from './modules/locations/locations.module.js';
import { CatalogModule } from './modules/catalog/catalog.module.js';
import { CartModule } from './modules/cart/cart.module.js';
import { OrdersModule } from './modules/orders/orders.module.js';
import { PaymentsModule } from './modules/payments/payments.module.js';
import { DeliveriesModule } from './modules/deliveries/deliveries.module.js';
import { PartnersModule } from './modules/partners/partners.module.js';
import { InventoryModule } from './modules/inventory/inventory.module.js';
import { FinanceModule } from './modules/finance/finance.module.js';
import { SupportModule } from './modules/support/support.module.js';
import { PrivacyModule } from './modules/privacy/privacy.module.js';
import { AdminModule } from './modules/admin/admin.module.js';

@Module({
  imports: [
    DatabaseModule,
    HealthModule,
    AuthModule,
    LocationsModule,
    CatalogModule,
    CartModule,
    OrdersModule,
    PaymentsModule,
    DeliveriesModule,
    PartnersModule,
    InventoryModule,
    FinanceModule,
    SupportModule,
    PrivacyModule,
    AdminModule,
  ],
})
export class AppModule {}
