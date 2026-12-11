# NIGHTBITE — Architecture Decision Records (ADRs)

**Date:** 2026-12-11  
**Status:** Active Baseline for Phases 1–12

---

## ADR-001: Modular Monolith + PostgreSQL Outbox Before Microservices
- **Decision:** Build `apps/api` (NestJS v12) and `apps/worker` (Node worker) as a modular monolith backed by a single PostgreSQL 16+ database (Supabase managed PostgreSQL in staging/prod), using transactional `outbox_events` and `background_jobs` tables instead of Kafka/RabbitMQ/microservices or Redis.
- **Rationale:** Avoids distributed-transaction complexity, lowers fixed infrastructure cost for the LPU pilot, preserves strict ACID guarantees across inventory reservation + order creation + financial ledger writes, and allows clean domain extraction later if scale justifies it.
- **Reversibility:** Domain modules (`auth`, `locations`, `catalog`, `inventory`, `cart`, `orders`, `payments`, `deliveries`, `finance`, `support`, `privacy`, `admin`) communicate via typed internal service interfaces and outbox events.

## ADR-002: Long-Running Managed Container Hosting (Not Serverless) for API & Worker
- **Decision:** Package `apps/api` and `apps/worker` as Docker containers (`infrastructure/docker/`) deployable to long-running managed Node/container services (e.g., Railway, Fly.io, Render, or AWS ECS/EC2 in `ap-south-1` Mumbai for India data localization). Do **not** deploy NestJS API or background workers to serverless functions or Vercel without explicit approval.
- **Rationale:** Webhooks, idempotent payment reconciliation, durable job polling, OpenTelemetry exporters, and predictable latency/connection pooling perform reliably on persistent containers. Hosting in Indian regions (`ap-south-1`) satisfies RBI payment data localization and keeps latency to Punjab low.

## ADR-003: Dual-Theme Semantic Design Token System (`Midnight Premium` & `Modern Commerce`)
- **Decision:** Author a single platform-agnostic token source in `packages/design-tokens` exporting CSS custom properties (for Tailwind CSS v4 `@theme`) and typed React Native theme objects (for `apps/mobile`).
- **Anti-Flash Guarantee:** On `apps/web`, a tiny inline pre-hydration script reads the `nb_theme` cookie/localStorage preference and sets `data-theme="midnight" | "modern"` on `<html>` before first paint, preventing theme flashing while keeping cart state purely in client/server memory independent of CSS variables.

## ADR-004: Integer Paise & Immutable Double-Entry Ledger
- **Decision:** All monetary fields across PostgreSQL, API DTOs, TypeScript domain types, and payment adapters use **64-bit / safe integer paise** (`BIGINT` in PostgreSQL, `number` integer in TS) with explicit `currency = 'INR'`. All financial flows post balanced debit/credit entries to `ledger_transactions` and `ledger_entries`.
- **Rationale:** Eliminates floating-point rounding drift and prevents misclassifying 100% of GMV as NIGHTBITE revenue (separating owned-stock revenue, partner pass-through liability, 12% configurable commission, delivery fee, GST, payment gateway fee, and refunds).

## ADR-005: Privacy-First Location & Delivery Handover Model
- **Decision:** Use manual selection across the configurable hierarchy (`Country → State → City → University → Campus → Hostel → Block → Approved Delivery Point`). Do **not** request GPS permission in the customer app by default, do **not** collect background location, and use **status-based tracking + expiring, rate-limited 6-digit handover OTPs** instead of live rider GPS surveillance.
- **Rationale:** Complies with DPDP Act 2023 data minimization, Google Play minimal-permission policy, and university hostel gate/handover realities.

## ADR-006: Hosted Payment Boundary (SAQ A Scope Minimization)
- **Decision:** Integrate Razorpay / Cashfree via a strict `PaymentProvider` adapter interface using server-created payment intents, official hosted checkout / native SDKs, HMAC-SHA256 webhook signature verification, and idempotency keys. NIGHTBITE servers never receive, process, or store raw PAN, CVV, or UPI PINs.
- **Development Mode:** Use explicit `SANDBOX` / `TEST_MODE` payment adapters flagged visibly in UI; production activation requires merchant KYC and explicit operator approval.

## ADR-007: Native Android Toolchain for API 36 & 16 KB Page Alignment
- **Decision:** Build `apps/mobile` using Expo SDK 54+ / React Native 0.81+ with `expo-build-properties` targeting `compileSdkVersion = 36`, `targetSdkVersion = 36`, `minSdkVersion = 24`, Hermes engine, New Architecture enabled, and audited native modules for 16 KB ELF page alignment.
- **Rationale:** Meets Google Play's August 31, 2026 Android 16 (API 36) mandate and hardware 16 KB memory-page compatibility requirement.
