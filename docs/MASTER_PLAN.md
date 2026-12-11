# NIGHTBITE — Master Plan & Product Requirements Document (PRD)

**Brand:** NIGHTBITE  
**Tagline:** EVERY CRAVING. ONE PLACE.  
**Positioning:** Premium campus food, snacks, and convenience marketplace  
**Document Version:** 1.0.0  
**Last Updated:** 2026-12-11 (Asia/Kolkata)

---

## 1. Executive Summary & Scope

NIGHTBITE operates a dual-supply campus commerce platform combining:
1. **NIGHTBITE-owned packaged inventory** (chips, snacks, biscuits, chocolates, cold beverages, instant food, convenience items) stored in campus-proximate dark/micro-stockrooms with FEFO batch control.
2. **Freshly prepared meals from approved canteen partners** onboarded under configurable commission terms.

The customer experiences **one unified catalogue, one shopping cart, one checkout, one parent order, and one coordinated handover** at university-approved delivery points.

### Planning Assumptions (Configurable — Not Finalized Legal Agreements)
| Parameter | Proposed Pilot Value | Config Key |
|---|---|---|
| Country / Currency / Timezone | India / `INR` (paise integer) / `Asia/Kolkata` | `platform.locale` |
| Initial University | Lovely Professional University (LPU), Punjab | `tenant.university` |
| Proposed Pilot Hostel | BH13 (subject to written university permission) | `tenant.hostel` |
| Initial Canteen Partners | Up to 2 approved partners | `pilot.max_active_partners` |
| Max Canteen Partners per Order | 1 (plus NIGHTBITE owned inventory) | `cart.max_partners_per_order` |
| Max Pickup Points per Order | 2 (1 stockroom + 1 canteen) | `cart.max_pickup_points` |
| Proposed Partner Commission | 12% (configurable per partner/category) | `commission.default_bps` (1200) |
| Proposed Delivery Fee | ₹15–₹20 (1500–2000 paise, zone-configurable) | `delivery.fee_paise` |
| Proposed Operating Hours | 18:30–22:30 IST (6:30 PM–10:30 PM) | `schedule.operating_hours` |
| Proposed Target AOV | ₹200 (20000 paise) | `analytics.target_aov_paise` |

> **Governance Rule:** Every value above lives in database-backed configuration tables (`application_settings`, `commission_rules`, `service_zones`, `operating_hours`) and is never hardcoded as an unchangeable business constant.

---

## 2. Target Deliverables & System Components

1. **Customer E-Commerce Website + Installable PWA** (`apps/web`): Next.js 16.5 App Router, React, TypeScript strict, Tailwind CSS v4, Motion, TanStack Query v5, React Hook Form + Zod.
2. **Native Android Application** (`apps/mobile`): React Native (0.81+ / Expo SDK 54+), Expo Router, Reanimated, `expo-secure-store` (Keystore-backed), FCM push notifications, Play Integrity readiness, targetSdkVersion 36 (Android 16) + 16 KB page alignment.
3. **Management Portals** (`apps/admin`, `apps/partner`, `apps/rider`, `apps/operations`, `apps/finance`): Role-scoped web portals sharing `packages/web-ui`, `packages/design-tokens`, and `packages/api-client`.
4. **Unified Modular-Monolith Backend & Worker** (`apps/api`, `apps/worker`): NestJS v12 REST API (`/api/v1`), OpenAPI 3.1 specification, PostgreSQL-backed transactional outbox + durable background jobs, Supabase Auth & Storage integration, scoped realtime status updates.
5. **PostgreSQL Database** (`database/`): Normalized schema across Identity, Locations, Partners, Catalogue, Inventory, Commerce, Finance/Ledger, Delivery, Support/Marketing, and Infrastructure; Row-Level Security (RLS) enabled by default; immutable financial snapshots in integer paise.
6. **Brand & Dual-Theme Design System** (`assets/`, `packages/design-tokens`, `packages/web-ui`, `packages/mobile-ui`):
   - **Theme 1: Midnight Premium** (`#101010` bg, `#222222` surface, `#FF6B00` primary, `#FFC857` accent, `#FFFFFF` text)
   - **Theme 2: Modern Commerce** (`#FFFFFF` bg, `#F5F5F5` secondary surface, `#FF6500` primary, `#FFE4CC` accent, `#202020` text)
   - Plus **Follow System**, synchronized across authenticated devices, zero flash on load.

---

## 3. Sequential Phase Roadmap

- **Phase 0 (Current):** Global commerce research, workspace inspection, architecture decisions, OWASP threat model, DPDP data inventory, Indian legal compliance register, Google Play release checklist.
- **Phase 1:** Monorepo scaffolding (`pnpm` + Turborepo), Docker local stack, complete SQL migrations + RLS policies + synthetic seeds, shared `domain-types`, `validation`, `business-rules`, `configuration`, `localization`, NestJS API foundation, Supabase Auth/RBAC guards.
- **Phase 2:** Original NIGHTBITE brand SVGs (primary, horizontal, compact, monochrome, dark/light, favicon, adaptive icon, splash, packaging/bag guidelines), `design-tokens`, `web-ui`, `mobile-ui` with dual-theme + WCAG 2.2 AA contrast verification.
- **Phase 3:** Customer website (`apps/web`): 40+ routes, campus/hostel manual selector, PostgreSQL FTS + trigram search, unified guest/auth cart, Legal Metrology & FSSAI product disclosures, PWA manifest & safe offline fallback.
- **Phase 4:** Checkout, server-calculated totals, atomic stock reservation, Razorpay/Cashfree payment boundary + signed webhook idempotency, 7-state order orchestration & worker outbox.
- **Phase 5:** Canteen Partner Portal, Rider Portal (expiring OTP handover, contact masking, zero continuous tracking), Inventory & Operations Portals (FEFO, batches, recalls, picking/packing).
- **Phase 6:** Native Android Application (`apps/mobile`) with all 25 required screens, Android 16 edge-to-edge, TalkBack semantics, minimal permissions, deep links, and Play Store compliance.
- **Phase 7:** Double-entry Ledger & Weekly Settlements, Super Admin Control Center, Customer Support & Grievance Portal (48h ack / 30d SLA / NCH-ready).
- **Phase 8:** Security, Privacy (DPDP consent dashboard, in-app + web account deletion), Accessibility (WCAG 2.2 AA), and Legal page review.
- **Phase 9:** Automated unit, integration, E2E, security (BOLA/IDOR, webhook forgery, race condition), and performance test suites.
- **Phase 10–12:** Staging deployment docs, Play Store assets & Data Safety worksheet, controlled pilot readiness checklist (gated on written university permission, FSSAI Central license, merchant KYC, and qualified legal/tax review).
