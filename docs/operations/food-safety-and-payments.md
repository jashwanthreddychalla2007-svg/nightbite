# NIGHTBITE — Food Safety Controls & Payment Integration Guide

## 1. Food Safety & FSSAI Controls
- **Central Licensing:** NIGHTBITE requires a Central FSSAI E-Commerce FBO License prior to commercial operation across both owned inventory and marketplace listings.
- **Partner Verification Gate:** Canteen partners and packaged products cannot move to `PUBLISHED` without verified `fssai_license_number`, `fssai_valid_until`, `ingredients_text`, `allergens`, `dietary_type`, and `storage_requirements`.
- **FEFO & Batch Traceability:** Every packaged unit is linked to `inventory_batches` (`batch_code`, `expiry_date`), enforcing First-Expired-First-Out dispatch and instant batch quarantine/recall.
- **Rider Hygiene:** Thermal bags separate cold beverages (`2°C–6°C`) from hot canteen meals; tamper-evident seals applied at pickup.

## 2. Payment Integration & PCI DSS SAQ A Guide
- **Provider Strategy:** Razorpay or Cashfree (RBI-authorized Payment Aggregators), selected via `PAYMENT_PROVIDER`.
- **SAQ A Scope Boundary:** NIGHTBITE uses hosted checkout / official native SDKs only. Raw PAN, CVV, and UPI PINs never touch NIGHTBITE web, Android, or API servers.
- **Server-Authoritative Flow:**
  1. Client posts `POST /api/v1/orders/checkout` with `idempotencyKey`.
  2. Server recalculates item prices, taxes, and delivery fee in integer paise, reserves FEFO stock atomically, creates `PAYMENT_PENDING` order, and creates gateway order (`provider_order_id`).
  3. Gateway sends signed webhook to `POST /api/v1/payments/webhooks/:provider`.
  4. API verifies raw-body HMAC-SHA256 using `crypto.timingSafeEqual`, deduplicates via `webhook_events (provider, provider_event_id)`, verifies amount & currency (`INR`), and atomically transitions order to `CONFIRMED` + commits stock + emits outbox event.
- **Sandbox Policy:** `PAYMENT_MODE=sandbox` is enforced in dev/staging; `LoadConfig` throws a startup error if `ALLOW_TEST_PAYMENT_SIMULATION=true` in `production`.
