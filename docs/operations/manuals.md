# NIGHTBITE — Operations, Partner, Rider, Inventory, Finance & Admin Manuals

## 1. Super Admin Manual (`apps/admin`, Port 3005)
- **Authentication:** Requires MFA (`aal2`) and `super_admin` or `campus_manager` role.
- **Pilot Assumptions:** Adjust commission (`defaultCommissionBps`, proposed 1200 bps = 12%), delivery fee (`defaultDeliveryFeePaise`, proposed ₹15–₹20), max partners per order (1), and operating hours (18:30–22:30 IST) via `application_settings`—never via source-code edits.
- **Emergency Controls:** Use **Emergency Campus Suspension** or **Maintenance Mode** immediately during university closures or security incidents; every action writes to `audit_logs`.

## 2. Canteen Partner Manual (`apps/partner`, Port 3001)
- **Onboarding:** Upload valid FSSAI License/Registration and GST documents; operations verifies before `onboarding_status = 'APPROVED'`.
- **Daily Shift:** Toggle **Accepting Orders** on at 6:30 PM IST; system auto-pauses when `active_order_count >= max_concurrent_orders`.
- **Order Workflow:** Accept paid orders → prepare within `prep_deadline_at` → mark **Ready for Pickup** → hand over sealed package to assigned rider.
- **Settlements:** Weekly settlement statements detail gross sales, configurable 12% commission, and net payout.

## 3. Rider Manual (`apps/rider`, Port 3002)
- **Privacy & Scope:** Only assigned active deliveries are visible; customer names are masked and expire immediately upon delivery.
- **Handover Protocol:** Collect Stop 1 (WH-LPU-BH13 stockroom crate) and Stop 2 (Canteen Counter, if mixed cart) → proceed to **BH13 Main Security Gate** → verify customer's **6-digit OTP** (max 5 attempts) → never enter unauthorized hostel rooms.

## 4. Inventory Manual (`apps/operations`, Port 3003)
- **Receiving (GRN):** Record supplier invoice, batch code, manufacturing date, and **expiry date** on every inbound carton.
- **FEFO Picking:** Pick earliest-expiry active batch first (`fn_reserve_inventory_fefo` allocates automatically).
- **Recalls & Wastage:** Quarantine damaged or near-expiry batches immediately; log wastage with cost impact.

## 5. Finance Manual (`apps/finance`, Port 3004)
- **Revenue Separation:** Never report partner GMV as NIGHTBITE revenue. Separate: (a) NIGHTBITE owned-stock retail revenue, (b) partner pass-through liability (`2010_PARTNER_PAYABLE`), (c) 12% commission revenue (`4020_COMMISSION_REV`), (d) delivery fee revenue (`4030_DELIVERY_FEE_REV`), (e) retail GST vs Section 9(5) restaurant GST.
- **Reconciliation & Payouts:** Match captured `payments` against gateway settlement reports before approving weekly `settlements` and recording bank UTR.
