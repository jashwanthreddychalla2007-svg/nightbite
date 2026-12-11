-- ============================================================================
-- NIGHTBITE — Row-Level Security (RLS) Policies
-- Principle: Deny by default. Separate public catalogue from private user/partner/finance data.
-- ============================================================================

-- Helper role-check functions (reads JWT claim or user_roles table)
CREATE OR REPLACE FUNCTION nb_has_role(p_role TEXT)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
      AND r.code = p_role
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION nb_is_partner_member(p_partner_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM partner_users pu
    WHERE pu.partner_id = p_partner_id
      AND pu.user_id = auth.uid()
      AND pu.is_active = TRUE
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Enable RLS across all sensitive tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE privacy_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_deletion_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE fulfillment_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Public catalogue read policies (safe non-PII tables)
ALTER TABLE catalog_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY catalog_public_read ON catalog_items
  FOR SELECT USING (publication_status = 'PUBLISHED' OR nb_has_role('super_admin') OR nb_has_role('operations_manager'));

ALTER TABLE campuses ENABLE ROW LEVEL SECURITY;
CREATE POLICY campuses_public_read ON campuses
  FOR SELECT USING (is_active = TRUE OR nb_has_role('super_admin'));

ALTER TABLE hostels ENABLE ROW LEVEL SECURITY;
CREATE POLICY hostels_public_read ON hostels
  FOR SELECT USING (is_serviceable = TRUE OR nb_has_role('super_admin'));

-- Customer self-scoped policies
CREATE POLICY profiles_self_select ON profiles
  FOR SELECT USING (id = auth.uid() OR nb_has_role('super_admin') OR nb_has_role('security_admin'));

CREATE POLICY profiles_self_update ON profiles
  FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY user_prefs_self_all ON user_preferences
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY consent_self_select ON consent_records
  FOR SELECT USING (user_id = auth.uid() OR nb_has_role('security_admin'));

CREATE POLICY privacy_requests_self ON privacy_requests
  FOR ALL USING (user_id = auth.uid() OR nb_has_role('security_admin')) WITH CHECK (user_id = auth.uid());

CREATE POLICY deletion_requests_self ON account_deletion_requests
  FOR SELECT USING (user_id = auth.uid() OR nb_has_role('security_admin'));

CREATE POLICY carts_self ON carts
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY cart_items_self ON cart_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM carts c WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid())
  );

CREATE POLICY favorites_self ON favorites
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Orders: Customer sees own; Partner sees own fulfillment_group; Ops/Admin scoped
CREATE POLICY orders_scoped_select ON orders
  FOR SELECT USING (
    customer_id = auth.uid()
    OR nb_has_role('operations_manager')
    OR nb_has_role('super_admin')
    OR nb_has_role('support_agent')
  );

CREATE POLICY order_items_scoped_select ON order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders o WHERE o.id = order_items.order_id AND o.customer_id = auth.uid())
    OR nb_has_role('operations_manager')
    OR nb_has_role('super_admin')
  );

CREATE POLICY fulfillment_partner_scoped ON fulfillment_groups
  FOR SELECT USING (
    nb_is_partner_member(partner_id)
    OR nb_has_role('operations_manager')
    OR nb_has_role('super_admin')
  );

-- Finance & Settlements: Partner sees own settlements; Finance & Super Admin manage
CREATE POLICY settlements_scoped ON settlements
  FOR SELECT USING (
    nb_is_partner_member(partner_id)
    OR nb_has_role('finance_manager')
    OR nb_has_role('super_admin')
  );

CREATE POLICY payments_scoped ON payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders o WHERE o.id = payments.order_id AND o.customer_id = auth.uid())
    OR nb_has_role('finance_manager')
    OR nb_has_role('super_admin')
  );

CREATE POLICY refunds_scoped ON refunds
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders o WHERE o.id = refunds.order_id AND o.customer_id = auth.uid())
    OR nb_has_role('finance_manager')
    OR nb_has_role('support_agent')
    OR nb_has_role('super_admin')
  );

-- Deliveries: Rider sees ONLY assigned deliveries; expires PII access cleanly
CREATE POLICY deliveries_scoped ON deliveries
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders o WHERE o.id = deliveries.order_id AND o.customer_id = auth.uid())
    OR EXISTS (SELECT 1 FROM riders r WHERE r.id = deliveries.rider_id AND r.user_id = auth.uid())
    OR nb_has_role('operations_manager')
    OR nb_has_role('super_admin')
  );

-- Support Tickets & Notifications
CREATE POLICY tickets_scoped ON support_tickets
  FOR ALL USING (
    user_id = auth.uid()
    OR nb_has_role('support_agent')
    OR nb_has_role('super_admin')
  );

CREATE POLICY ticket_messages_scoped ON support_messages
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM support_tickets t WHERE t.id = support_messages.ticket_id AND t.user_id = auth.uid())
    OR nb_has_role('support_agent')
    OR nb_has_role('super_admin')
  );

CREATE POLICY notifications_self ON notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY audit_logs_security_only ON audit_logs
  FOR SELECT USING (nb_has_role('security_admin') OR nb_has_role('super_admin'));
