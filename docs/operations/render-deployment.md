# NIGHTBITE — Render Deployment Guide

## 1. Blueprint Architecture ([render.yaml](file:///C:/Users/lenovo/.gemini/antigravity/scratch/nightbite/render.yaml))
- **`nightbite-api`** (`Web Service`, Docker `infrastructure/docker/Dockerfile.api`, health check `/api/v1/health/live`)
- **`nightbite-worker`** (`Background Worker`, Docker `infrastructure/docker/Dockerfile.worker`)
- **`nightbite-web`** (`Web Service`, Docker `infrastructure/docker/Dockerfile.web`)

## 2. Database & India Localization Setup
1. Provision managed **Supabase PostgreSQL in Mumbai (`ap-south-1`)** (recommended for RBI/DPDP localization) and apply `database/migrations/0001..0005.sql`, `database/functions/0001_core_functions.sql`, and `database/policies/0001_rls_policies.sql`.
2. (Optional Render-only staging): Add a Render PostgreSQL service in `render.yaml` and wire `fromDatabase` only after explicit billing approval.

## 3. Required Secrets on First Render Blueprint Sync
Set these `sync: false` environment variables in the Render Dashboard before deploying:
- `DATABASE_URL` (PostgreSQL connection string)
- `WEB_BASE_URL` (e.g., `https://nightbite-web.onrender.com`)
- `NEXT_PUBLIC_API_BASE_URL` (e.g., `https://nightbite-api.onrender.com/api/v1`)
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- Payment aggregator sandbox/live secrets (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) when activating payments.

## 4. Portal Deployment (Optional Additional Render Web Services)
Each portal (`partner`, `rider`, `operations`, `finance`, `admin`) can also be deployed behind VPN/MFA access using `pnpm --filter @nightbite/<portal>... build && pnpm --filter @nightbite/<portal> start`.
