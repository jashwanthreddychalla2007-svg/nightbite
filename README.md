# NIGHTBITE — EVERY CRAVING. ONE PLACE.

Production-grade campus food, snacks, and convenience marketplace monorepo combining **NIGHTBITE-owned packaged inventory** and **freshly prepared canteen meals** into one unified catalogue, one shopping cart, one checkout, and one OTP-verified hostel handover.

> **Commercial Pilot Notice:** Proposed initial pilot at Lovely Professional University (BH13), Punjab, India (`INR`, `Asia/Kolkata`, proposed 6:30 PM – 10:30 PM IST) is strictly subject to written university permission, FSSAI Central licensing, GST/legal sign-off, and payment aggregator KYC.

## Repository Structure

- `apps/web` — Customer Next.js 16.5 App Router storefront + installable PWA (`Midnight Premium` & `Modern Commerce` dual-theme)
- `apps/mobile` — Native Android application (React Native 0.81+ / Expo SDK 54+, API 36, 16 KB page aligned, 25 screens)
- `apps/api` — NestJS v12 modular monolith REST API (`/api/v1`)
- `apps/worker` — Durable PostgreSQL outbox & reservation-expiry background worker
- `apps/partner`, `apps/rider`, `apps/operations`, `apps/finance`, `apps/admin` — Role-scoped staff & partner portals
- `packages/` — Shared `design-tokens`, `web-ui`, `mobile-ui`, `api-client`, `domain-types`, `validation`, `business-rules`, `localization`, `configuration`
- `database/` — PostgreSQL migrations (`0001`–`0005`), atomic FEFO & deletion functions, Row-Level Security (RLS) policies, synthetic dev seeds
- `infrastructure/` — Dockerfiles & `docker-compose.yml`
- `assets/` — Original NIGHTBITE brand SVGs & studio product cutouts
- `docs/` — Global research benchmark, PRD, ADRs, OpenAPI 3.1 spec, OWASP threat model, DPDP data inventory, compliance register, operational manuals, and Google Play checklist
- `tests/` — Unit, integration, security, E2E Playwright, and k6 performance suites

## Quick Start (On Provisioned Node 22 + pnpm 10 + Docker Host)

```bash
cp .env.example .env
pnpm install
docker compose -f infrastructure/docker/docker-compose.yml up -d postgres
pnpm --filter @nightbite/api... build
pnpm test:unit
pnpm --filter @nightbite/web dev
```
