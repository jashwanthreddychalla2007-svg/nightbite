# NIGHTBITE — Role-Based Access Control (RBAC) Permission Matrix

**Enforced by:** NestJS `AuthGuard` + `RolesGuard` (MFA required for privileged staff roles) + PostgreSQL RLS Policies.

| Role | MFA Required | Scope Constraint | Permitted Domains | Explicitly Denied |
|---|---|---|---|---|
| `customer` | Optional | `user_id = auth.uid()` | Public catalogue, own cart/orders/favorites/tickets/privacy export/account deletion | Other customers' orders, staff portals, internal cost prices, partner payouts |
| `rider` | Optional | Assigned `delivery_id` only | Availability toggle, assigned pickups/handover points, OTP issue/verify, earnings summary | Unassigned orders, full customer contact/email, PII after delivery completion |
| `inventory_operator` | Optional | Assigned `warehouse_id` | GRN receiving, FEFO picking lists, packing verification, batch expiry & wastage logs | Payment captures, partner settlements, role management |
| `canteen_operator` | Optional | Assigned `partner_id` | View incoming paid orders for own canteen, accept/reject, mark ready for pickup | Other partners' menus/orders, customer contact PII, platform financial ledger |
| `canteen_manager` | **Yes** | Assigned `partner_id` | Menu/availability/capacity management, sales & commission statements, weekly settlement views | Modifying commission rates directly, other partners, customer PII export |
| `support_agent` | **Yes** | Minimum necessary view | Ticket inbox, masked order/delivery status, initiate refund requests (`PENDING_APPROVAL`) | Direct refund payout approval, modifying ledger entries, full database dumps |
| `operations_manager` | **Yes** | Campus-scoped | Dispatch/rider assignment, batch quarantine/recalls, serviceability & capacity overrides | Direct financial ledger edits, security admin audit log deletion |
| `finance_manager` | **Yes** | Finance ledger | Financial summary, payment reconciliation, approve refunds & weekly partner settlements, invoices | Unrestricted customer support chat/PII, modifying security roles |
| `campus_manager` | **Yes** | Assigned `campus_id` | Hostels, delivery locations, operating hours, holiday closures, emergency suspension | Modifying code/feature flags, partner bank account tampering |
| `security_admin` | **Yes** | Security & Privacy | Audit logs, security alerts, privacy/DPDP requests, deletion verification | Approving financial settlements or modifying orders |
| `super_admin` | **Yes** | Platform-wide (Audited) | System configuration, roles/permissions, feature flags, maintenance mode, emergency suspension | Unaudited mutations (every privileged action writes immutable `audit_logs`) |
