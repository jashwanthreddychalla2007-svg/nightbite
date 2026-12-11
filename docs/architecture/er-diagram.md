# NIGHTBITE — System Architecture & Database ER Diagrams

## 1. Modular Monolith Architecture

```mermaid
flowchart LR
  Web["Next.js Web + PWA\n(apps/web)"] --> Api["NestJS Modular Monolith\n(/api/v1)"]
  Android["Expo React Native Android\n(apps/mobile, API 36)"] --> Api
  Portals["Staff & Partner Portals\n(admin, partner, rider, ops, finance)"] --> Api
  Api --> Pg["PostgreSQL 16 + RLS\n(Primary ACID Store + FTS)"]
  Api --> Outbox["Transactional Outbox\n& Background Jobs"]
  Outbox --> Worker["Durable Worker\n(apps/worker)"]
  Api --> Pay["Payment Gateway Adapter\n(Razorpay / Cashfree / Sandbox)"]
  Pay -->|HMAC-SHA256 Webhook| Api
  Worker --> Notify["Push / Email / SMS\n(FCM Lockscreen-Safe)"]
```

## 2. Core Database Entity-Relationship Overview

```mermaid
erDiagram
  PROFILES ||--o{ USER_ROLES : holds
  ROLES ||--o{ USER_ROLES : assigned
  CAMPUSES ||--o{ HOSTELS : contains
  HOSTELS ||--o{ DELIVERY_LOCATIONS : approves
  SELLERS ||--o| PARTNERS : operates
  SELLERS ||--o{ CATALOG_ITEMS : offers
  CATALOG_ITEMS ||--o{ PRODUCT_VARIANTS : has
  WAREHOUSES ||--o{ INVENTORY_BATCHES : stores
  PRODUCT_VARIANTS ||--o{ INVENTORY_BATCHES : tracked_in
  PROFILES ||--o{ ORDERS : places
  ORDERS ||--o{ FULFILLMENT_GROUPS : splits_into
  FULFILLMENT_GROUPS ||--o{ ORDER_ITEMS : contains
  ORDERS ||--o{ PAYMENTS : settled_by
  PAYMENTS ||--o{ REFUNDS : refunded_via
  ORDERS ||--o| DELIVERIES : fulfilled_by
  DELIVERIES ||--o| DELIVERY_VERIFICATIONS : verified_with_otp
  PARTNERS ||--o{ SETTLEMENTS : paid_via
  LEDGER_TRANSACTIONS ||--o{ LEDGER_ENTRIES : balances
```
