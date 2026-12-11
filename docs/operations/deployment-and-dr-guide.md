# NIGHTBITE — Deployment, Backup/DR & Incident Response Guide

## 1. Environment Topology & Hosting Rules
- **Environments:** `local` → `testing` → `staging` → `production` (strictly isolated PostgreSQL instances, Supabase projects, payment credentials, and signing keys).
- **Backend & Worker Hosting:** Deploy `apps/api` and `apps/worker` via `infrastructure/docker/Dockerfile.api` and `Dockerfile.worker` to **long-running managed container hosting in India (`ap-south-1` Mumbai)** for RBI payment data localization and low latency to Punjab.
- **Forbidden Patterns:** Do not deploy long-running NestJS/worker services to incompatible serverless functions, and do not deploy to Vercel without explicit operator approval.

## 2. Backup, Encryption & Disaster Recovery
1. **Automated Encrypted Backups:** Daily automated PostgreSQL snapshots + WAL archiving stored encrypted in India region (`ap-south-1`), retained 30 days.
2. **Deletion Resurrection Prevention:** Before opening restored databases to traffic, run the mandatory post-restore tombstone scrub:
   ```sql
   UPDATE profiles p
   SET full_name = 'Deleted User', email = NULL, phone_e164 = NULL, account_status = 'DELETED', deleted_at = NOW()
   FROM deleted_account_tombstones t
   WHERE encode(digest(p.id::text, 'sha256'), 'hex') = t.user_id_sha256;
   ```
3. **Monthly Restore Drills:** Restore latest snapshot into an isolated staging DB, verify `fn_reserve_inventory_fefo`, verify tombstone scrub, and record RPO/RTO metrics.

## 3. Incident Response Plan (CERT-In, RBI & DPDP)
- **NTP & Log Localization:** All servers synchronize UTC clocks via NIC/NPL NTP servers and retain structured JSON audit/security logs (with PII redacted) for **at least 180 rolling days inside India**.
- **6-Hour Reporting Window (CERT-In & RBI):** Security incidents (credential compromise, data exfiltration, payment anomaly, ransomware, service outage) must be reported to **CERT-In within 6 hours of detection** (and to **RBI / Payment Aggregator** where payment systems are impacted).
- **72-Hour DPBI Notification (DPDP Rules 2025):** Notify the Data Protection Board of India and affected data principals for qualifying personal data breaches.
- **Playbooks:**
  - *Payment Anomaly:* Toggle `ALLOW_TEST_PAYMENT_SIMULATION=false` check, freeze affected settlements, reconcile `webhook_events` vs gateway dashboard.
  - *Food Safety / Recall:* Run `POST /api/v1/inventory/batches/:batchId/quarantine`, set `catalog_items.publication_status = 'RECALLED'`, notify affected customers via transactional alert.
  - *Unauthorized Admin Activity:* Revoke all sessions, rotate `SUPABASE_JWT_SECRET`, export `audit_logs` by `correlation_id`.
