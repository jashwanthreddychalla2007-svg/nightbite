# NIGHTBITE — Assessments, Known Limitations & Production Launch Checklist

**Assessment Date:** 2026-12-11  
**Integrity Rule:** All runtime test & build checks that could not execute locally due to missing Node.js/pnpm/Docker/Android SDK on this host are explicitly reported as `BLOCKED_ENV` rather than fabricated.

---

## 1. Execution Verification Summary
| Check | Status | Notes |
|---|---|---|
| Git repository & phase checkpoints | **PASSED** | Clean commits across Phase 0, Phase 1, Phases 2–4, Phases 5–8 |
| SQL schema, RLS, functions & seeds authored | **AUTHORED / NOT EXECUTED** | `BLOCKED_ENV`: PostgreSQL/Docker not installed locally; CI runs `psql -v ON_ERROR_STOP=1` |
| TypeScript build, lint & Vitest unit/security tests | **AUTHORED / NOT EXECUTED** | `BLOCKED_ENV`: Node.js / pnpm not installed on host PATH |
| Playwright E2E, WCAG axe & k6 load smoke | **AUTHORED / NOT EXECUTED** | `BLOCKED_ENV`: Requires running Next.js + NestJS + PostgreSQL stack |
| Android `.aab` build & 16 KB `readelf` check | **CONFIGURED / NOT BUILT** | `BLOCKED_ENV`: Requires Expo EAS token or local Android SDK 36 + JDK |

---

## 2. Security, Accessibility & Performance Assessments
- **Security (OWASP ASVS v5 L2 / MASVS v2.1 / API Top 10 2023):**
  - Implemented: JWT HS256 `timingSafeEqual` verification, MFA (`aal2`) enforcement on privileged staff roles, Zod `.strict()` DTOs preventing mass assignment, customer BOLA scoping, partner tenant isolation, HMAC-SHA256 webhook verification + `webhook_events` replay deduplication, FEFO `FOR UPDATE` stock reservation, `allowBackup=false`, Keystore-backed `expo-secure-store`, PII-free lockscreen notifications.
  - Remaining pre-launch checks: Penetration test & SAST/DAST scan on deployed staging environment; TLS/HSTS verification behind production reverse proxy.
- **Accessibility (WCAG 2.2 Level AA & TalkBack):**
  - Engineered contrast-safe tokens (`#101010` on `#FF6B00` = 6.68:1; `#141414` on `#FF6500` = 6.5:1; `#B84300` link on `#FFFFFF` = 5.7:1), `prefers-reduced-motion` support, explicit Search Submit button, semantic landmarks, 48×48dp mobile buttons, and non-color-only dietary/status indicators.
  - Remaining pre-launch check: Automated axe-core & TalkBack device walkthrough on staging build.
- **Performance (Web Core Web Vitals p75 Targets: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1):**
  - Optimized via Next.js App Router, lightweight inline SVG product cutouts, `next/font` `display: swap`, zero-flash theme script, and PostgreSQL GIN FTS + trigram + composite indexes.

---

## 3. Known Limitations Report
1. **Local Toolchain Absence:** Host machine lacks `node`, `pnpm`, `docker`, and `Android SDK`; run `pnpm install && pnpm typecheck && pnpm test` in CI or a provisioned Node 22 + PostgreSQL 16 environment first.
2. **External Auth & Payment Adapters:** Supabase Auth PKCE email/OTP verification and live Razorpay/Cashfree SDK checkouts use clean integration boundaries and sandbox mode until merchant KYC and Supabase project credentials are provisioned.
3. **Legal & Institutional Placeholders:** Legal entity name, GSTIN, Central FSSAI license, Grievance Officer identity, and LPU written authorization are explicitly marked `[PENDING]` and must not be replaced with invented values.

---

## 4. Production Launch Gate Checklist (Must Be 100% Green Before Live Orders)
- [ ] Written permission obtained from Lovely Professional University for pilot hostel BH13.
- [ ] Company incorporation, GSTIN (plus CA review of Section 9(5) canteen treatment), and Central FSSAI E-Commerce FBO License active.
- [ ] Razorpay/Cashfree merchant KYC approved and `PAYMENT_MODE=live`, `ALLOW_TEST_PAYMENT_SIMULATION=false` verified.
- [ ] Qualified legal review completed on Privacy Policy, Terms, <18 student compliance, and Jan 1, 2027 Consumer Protection E-Commerce Amendment obligations (including NCH onboarding).
- [ ] Staging PostgreSQL migrations, RLS policies, backup restore + tombstone scrub drill, and CI security/E2E tests executed and passing.
- [ ] Google Play Internal & Closed Testing completed on `com.nightbite.app` (API 36, 16 KB aligned `.aab`) with genuine device screenshots and verified Data Safety disclosures.
