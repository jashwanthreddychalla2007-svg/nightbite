# NIGHTBITE — Privacy Data Inventory & Retention Schedule

**Regulatory Alignment:** India Digital Personal Data Protection (DPDP) Act 2023, DPDP Rules 2025 (notified Nov 14, 2025), OWASP MASVS-PRIVACY, Google Play Data Safety.  
**Last Updated:** 2026-12-11

---

## 1. Data Minimization Principle
NIGHTBITE collects **only** personal data strictly necessary for campus food & snack fulfillment, payment reconciliation, support resolution, and legal/tax accounting.
**Explicitly Excluded (Not Collected):** Aadhaar/PAN/student ID card scans from customers, continuous background GPS, contacts, call logs, SMS inbox, installed app lists, or behavioral advertising IDs.

---

## 2. Personal Data Inventory

| Data Category | Exact Fields | Collection Purpose | Legal Basis (DPDP 2023) | Storage Location | Access Roles | Third-Party Sharing | Retention Period | Deletion / Anonymization Process | Security Controls |
|---|---|---|---|---|---|---|---|---|---|
| **Customer Identity & Contact** | `user_id` (UUID), `full_name`, `email`, `phone_e164` (verified) | Account authentication, order updates, delivery OTP coordination | Consent (Sec 6) & Performance of service | PostgreSQL `profiles`, Supabase Auth | Customer (own), Support Agent (minimum masked view), Security Admin | SMS/Email OTP & notification provider (transactional only) | Active account + 30 days grace post-deletion request | Hard-delete contact fields & revoke auth user; replace profile display name with `Deleted User` | TLS 1.3, encryption at rest, RLS `auth.uid() = id`, PII redaction in logs |
| **Campus & Handover Selection** | `campus_id`, `hostel_id`, `block_id`, `delivery_location_id` | Serviceability check, rider dispatch to approved point | Consent / Contract fulfillment | PostgreSQL `user_preferences`, `orders` | Customer, Operations, Rider (active delivery only) | None (internal ops) | Saved preference deleted immediately on account deletion; order delivery point retained for tax audit | Decoupled from deleted identity; rider access expires on delivery completion | Server-side validation, no GPS coordinates stored |
| **Order & Cart History** | `order_number`, `items`, `paise` totals, timestamps, status history | Fulfillment, reorders, refunds, GST tax records | Legitimate legal/tax compliance & contract | PostgreSQL `orders`, `order_items` | Customer (own), Ops/Partner (scoped), Finance (anonymized for audit) | Canteen partner (order items only, no customer email/phone unless masked support) | 8 years for financial/GST ledger records (Indian tax law) | Customer PII links stripped/anonymized after account deletion; immutable tax invoice amounts kept | Immutable snapshot, RLS, BOLA checks |
| **Payment References** | `provider_order_id`, `provider_payment_id`, `method_type` (UPI/card token ref), `status` | Payment verification, reconciliation, refunds | Legal obligation & contract | PostgreSQL `payments`, `ledger_transactions` | Finance Manager, Security Admin (audited) | Razorpay / Cashfree (RBI-authorized PA) | 8 years (statutory accounting) | Never stores raw PAN/CVV/UPI PIN; reference decoupled from deleted PII | HMAC webhooks, SAQ A boundary, India data localization |
| **Support Tickets & Attachments** | `category`, `subject`, `message`, private storage `object_key` | Grievance redressal (48h ack / 30d resolution) | Consent & Consumer Protection compliance | PostgreSQL `support_tickets`, Private Storage Bucket | Customer (own), Support Agent, Grievance Officer | National Consumer Helpline (only if escalated by law/customer) | 3 years post-ticket closure | Delete storage objects & redact personal text upon deletion unless legal hold active | Private bucket, short-lived signed URLs, MIME/magic-byte check |
| **Consent & Privacy Logs** | `consent_type`, `granted`, `policy_version`, `timestamp`, `ip_hash` | Proof of affirmative opt-in/opt-out & DPDP auditability | Legal obligation (DPDP Sec 6(3)) | PostgreSQL `consent_records`, `privacy_requests` | Customer (own), Privacy/Security Admin | None | 5 years | Retained as anonymized compliance proof (hashed identifier) | Append-only audit trail, no pre-selected marketing |
| **Device Push Tokens** | `fcm_token`, `platform`, `app_version` | Transactional order/delivery push alerts (optional marketing if opted in) | Consent | PostgreSQL `notifications` / device token table | Backend Notification Worker | Firebase Cloud Messaging (Google) | Active session; purged immediately on logout/deletion | Deleted immediately on logout, token invalidation, or account deletion | Lock-screen safe payloads (no PII/order contents) |
| **Partner & Rider Records** | Partner FSSAI/GSTIN docs, Rider `full_name`, `phone`, `vehicle_type` | Food safety compliance, dispatch, weekly settlements | Contract & FSSAI statutory obligation | PostgreSQL `partners`, `riders`, Private Bucket | Partner/Rider (own), Ops, Finance, Admin | None | Contract duration + 8 years for tax/compliance | Private bucket cleanup after statutory retention | MFA for admin portals, signed URLs |

---

## 3. Backup Retention & Deletion Resurrection Prevention

- **Automated Encrypted Backups:** Daily snapshots retained for 30 days (staging/prod) in encrypted India-region storage (`ap-south-1`).
- **Preventing Account Resurrection on Restore:** Maintain a tombstone table/registry (`deleted_account_tombstones` storing irreversible SHA-256 hash of `user_id` + `deletion_completed_at`). Any disaster-recovery backup restoration script executes a mandatory post-restore scrub job that immediately re-purges/anonymizes any account present in the external immutable tombstone log before traffic is re-enabled.
- **Account Deletion Workflow (10 Steps):** Verified inside app (`/account/delete`), web (`/account/deletion`), and external public URL (`/account-deletion`), checking for unresolved active orders/refunds first, revoking all sessions & FCM tokens, anonymizing PII, deleting private support attachments, propagating processor deletion webhooks, and emitting a confirmation receipt.
