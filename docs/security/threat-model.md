# NIGHTBITE — Threat Model (STRIDE + OWASP ASVS v5.0 Level 2 / MASVS v2.1 / API Top 10 2023)

**Date:** 2026-12-11  
**Target Baselines:** OWASP ASVS v5.0.0 Level 2, OWASP MASVS v2.1.0, OWASP API Security Top 10 (2023)

---

## 1. Trust Boundaries & High-Value Assets

1. **Client Boundary (`apps/web`, `apps/mobile`):** Completely untrusted. Attackers can decompile APK/AAB, tamper with JS/HTTP requests, replay tokens, or forge client totals.
2. **Public Edge / API Gateway (`apps/api /api/v1`):** Enforces TLS 1.2+, HSTS, CSP, strict CORS, body size limits, rate limits, JWT verification, and DTO allowlisting.
3. **Database & Storage Boundary (PostgreSQL + Private Buckets):** Protected by parameterized queries, Row-Level Security (RLS), least-privilege roles, and short-lived signed URLs for FSSAI licenses/support attachments.
4. **Payment Provider Webhook Boundary:** Untrusted public endpoint protected by constant-time HMAC signature verification, timestamp tolerance, and `webhook_events` idempotency lock.

---

## 2. Threat Matrix & Required Mitigations

| Domain | Threat (STRIDE / OWASP) | Attack Scenario | Mandatory Control |
|---|---|---|---|
| **Authentication** | Credential stuffing, OTP brute force, account enumeration (`API2`) | Attacker probes `/auth/login` or `/auth/otp` to guess student accounts or hijack sessions | Uniform error messages; IP + identifier sliding-window rate limiting; PKCE OAuth; MFA required for privileged staff (`admin`, `finance`, `security_admin`, `ops_manager`); HttpOnly Secure SameSite cookies (web) & Keystore-backed `expo-secure-store` (Android); session revocation on password/email/deletion events. |
| **Authorization / RBAC** | BOLA / IDOR (`API1`), BFLA (`API5`), privilege escalation | Customer A fetches `/orders/{orderB_id}`, Partner 1 views Partner 2's settlement, or user passes `role: "super_admin"` in profile update (`API3` Mass Assignment) | Every repository query scopes by authenticated `user_id` / `partner_id` / `campus_id`; PostgreSQL RLS enforces tenant & owner isolation; strict Zod/class-validator DTOs strip unknown fields; users cannot mutate their own roles; sensitive refunds/settlements require dual-control approval + `audit_logs`. |
| **Checkout & Payments** | Price/fee tampering, coupon stacking, forged webhooks, replay attacks (`API6`) | Attacker modifies cart unit price to ₹1, sends fake payment success callback, or replays same Razorpay `payment.captured` webhook twice | Server ignores client prices/totals and recalculates from DB `catalog_items` + `commission_rules` + `service_zones`; `payment_intents` created server-side; webhooks verified via HMAC-SHA256 + `UNIQUE(provider, provider_event_id)` in `webhook_events`; `idempotency_keys` on checkout/payment/refund; state machine rejects duplicate capture/refund transitions. |
| **Inventory & Orders** | Race condition overselling final stock; expired batch sale; lost paid orders | Two students purchase last unit of snack simultaneously; or webhook arrives after reservation TTL | Atomic `SELECT ... FOR UPDATE` + FEFO (`ORDER BY expiry_date ASC`) stock reservation inside DB transaction with `CHECK (quantity_available >= 0)`; block quarantined/expired batches; late-payment webhook triggers deterministic compensation (re-reserve if available or auto-initiate full refund + alert ops). Never silently drop a paid order. |
| **Delivery Handover** | Rider reads unrelated customer data; unauthorized handover without OTP | Rider enumerates customer phone numbers or marks order delivered without student present | Rider endpoint returns masked contact and expires PII access once delivery is `DELIVERED`/`CANCELLED`; delivery confirmation requires rate-limited (max 5 attempts), expiring 6-digit OTP verified server-side via constant-time hash comparison. |
| **File Uploads & SSRF** | Malicious executable upload on support ticket / partner license (`API7`, `API8`) | Attacker uploads HTML/SVG/EXE payload or passes internal metadata URL | Allowlist MIME + magic-byte inspection (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`), max 5 MB; store in private bucket with random UUID key; serve via short-lived signed URLs with `Content-Disposition: attachment`; disable outbound user-supplied URL fetching. |
| **Mobile (MASVS)** | Token theft via backup/logs, intent hijacking, tampered client | Attacker extracts tokens from ADB backup or intercepts deep link `nightbite://` | `android:allowBackup="false"`, `android:usesCleartextTraffic="false"`, `exported="false"` on internal activities, App Links assetlinks verification + strict route/param validation, zero backend secrets in bundle, PII stripped from crash/console logs. |
| **Supply Chain & CI** | Compromised npm package, leaked `.env` secret | Secret committed to git or vulnerable dependency shipped | `.gitignore` blocks `.env*`; GitHub Actions runs secret scanning, `pnpm audit`, SBOM generation, and SAST checks. |
