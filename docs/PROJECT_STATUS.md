# NIGHTBITE — Project Status & Task Tracker

**Last Updated:** 2026-12-11T23:02:00+05:30  
**Current Phase:** Phase 0 → Phase 1 Transition  
**Repository:** `C:\Users\lenovo\.gemini\antigravity\scratch\nightbite`

---

## 1. Environment & Workspace Inspection Findings

- **Existing SNACKify / NIGHTBITE Project:** None found in `C:\Users\lenovo\.gemini\antigravity\scratch` or user root directories. Clean monorepo initialized on branch `main`.
- **Available Host Runtimes:**
  - `git` 2.54.0.windows.1 (Verified)
  - `uv` 0.12.16 (Verified)
- **Missing Host Tooling (Recorded Blocker):**
  - `node`, `pnpm`, `docker`, `java`, and Android SDK / Gradle are **not installed** in the active host PATH.
  - **Impact:** Source code, SQL migrations, OpenAPI specs, CI/CD workflows, tests, and documentation can be authored and statically validated completely, **but `pnpm install`, `tsc`, `eslint`, `vitest`/`jest`, `next build`, `nest build`, and `eas`/`gradle` Android AAB compilation cannot execute locally on this machine until Node.js 22+, pnpm 10+, Docker, and Android Studio/EAS credentials are installed/authorized.**
  - **Policy:** No test results or build passes will ever be fabricated. Every unexecuted runtime check is explicitly marked `BLOCKED_ENV` until run on a provisioned host or GitHub Actions runner.

---

## 2. Phase Tracker

| Phase | Scope | Status | Verification |
|---|---|---|---|
| **Phase 0** | Inspection, global research, MASTER_PLAN, ADR, threat model, data inventory, compliance register, Play checklist | `IN_PROGRESS` | Web sources retrieved 2026-12-11; docs under review |
| **Phase 1** | Monorepo, shared packages, PostgreSQL schema, RLS, seeds, NestJS API core & RBAC | `PENDING` | — |
| **Phase 2** | Brand SVGs, packaging/bag art direction, design tokens, dual-theme web & mobile UI kits | `PENDING` | — |
| **Phase 3** | Customer website, PWA, search, location selector, unified cart | `PENDING` | — |
| **Phase 4** | Checkout, payment boundary, webhooks, inventory reservation, order orchestration & worker | `PENDING` | — |
| **Phase 5** | Partner, Rider, Inventory, Operations portals | `PENDING` | — |
| **Phase 6** | Native Android app (Expo SDK 54 / API 36 / 16KB / TalkBack / Play Store readiness) | `PENDING` | — |
| **Phase 7** | Finance double-entry ledger, settlements, Super Admin, Support & Grievances | `PENDING` | — |
| **Phase 8** | Legal pages, DPDP privacy dashboard, account deletion (app + external web), WCAG 2.2 AA audit | `PENDING` | — |
| **Phase 9** | Automated unit/integration/e2e/security/performance test suites | `PENDING` | — |
| **Phase 10–12** | Deployment runbooks, DR/IR/operations manuals, Play Store assets, pilot launch checklist | `PENDING` | — |

---

## 3. Active Business, Legal & External Blockers

1. **Written University Permission (LPU / BH13):** Commercial operation on campus and hostel handover points cannot go live without written authorization from Lovely Professional University administration.
2. **Legal Entity, GSTIN & FSSAI Central License:** Placeholder legal fields (`[LEGAL_ENTITY_NAME]`, `[CIN]`, `[GSTIN]`, `[FSSAI_CENTRAL_LICENSE]`, `[GRIEVANCE_OFFICER_CONTACT]`) must be populated after incorporation, FSSAI Central E-Commerce FBO licensing, and qualified CA/legal review.
3. **Payment Aggregator Merchant KYC:** Razorpay / Cashfree production keys require verified merchant KYC; sandbox/mock adapter boundary is used during development.
4. **Google Play Developer Account & Package Ownership:** `com.nightbite.app` availability, organization DUNS verification, closed-testing track (if personal account), and release upload key must be provisioned before Play submission.
5. **Local Node.js / pnpm / Docker / Android SDK Runtime:** Not present on current host; required for local compilation and test execution.
