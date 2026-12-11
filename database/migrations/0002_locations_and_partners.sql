-- ============================================================================
-- NIGHTBITE — Migration 0002: Geographic Hierarchy, Operating Hours & Partners
-- ============================================================================

CREATE TABLE countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  iso_code CHAR(2) NOT NULL UNIQUE,
  name TEXT NOT NULL,
  currency_code CHAR(3) NOT NULL DEFAULT 'INR',
  default_timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID NOT NULL REFERENCES countries(id) ON DELETE RESTRICT,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (country_id, code)
);

CREATE TABLE cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_id UUID NOT NULL REFERENCES states(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (state_id, name)
);

CREATE TABLE universities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE RESTRICT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  written_permission_status TEXT NOT NULL DEFAULT 'PROPOSED_PENDING' CHECK (
    written_permission_status IN ('PROPOSED_PENDING', 'APPROVED', 'SUSPENDED')
  ),
  permission_reference TEXT,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE campuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id UUID NOT NULL REFERENCES universities(id) ON DELETE RESTRICT,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  emergency_suspended BOOLEAN NOT NULL DEFAULT FALSE,
  suspension_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (university_id, code)
);

CREATE TABLE hostels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  is_pilot BOOLEAN NOT NULL DEFAULT FALSE,
  is_serviceable BOOLEAN NOT NULL DEFAULT TRUE,
  room_delivery_authorized BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (campus_id, code)
);

CREATE TABLE hostel_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hostel_id UUID NOT NULL REFERENCES hostels(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (hostel_id, code)
);

CREATE TABLE service_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  delivery_fee_paise BIGINT NOT NULL CHECK (delivery_fee_paise >= 0),
  min_order_paise BIGINT NOT NULL DEFAULT 0 CHECK (min_order_paise >= 0),
  max_active_orders_per_slot INTEGER NOT NULL DEFAULT 30 CHECK (max_active_orders_per_slot > 0),
  estimated_delivery_min_minutes INTEGER NOT NULL DEFAULT 15,
  estimated_delivery_max_minutes INTEGER NOT NULL DEFAULT 30,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (campus_id, code)
);

CREATE TABLE delivery_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  hostel_id UUID NOT NULL REFERENCES hostels(id) ON DELETE RESTRICT,
  block_id UUID REFERENCES hostel_blocks(id) ON DELETE SET NULL,
  service_zone_id UUID NOT NULL REFERENCES service_zones(id) ON DELETE RESTRICT,
  location_type TEXT NOT NULL CHECK (location_type IN ('APPROVED_HOSTEL_GATE', 'APPROVED_COMMON_POINT', 'APPROVED_BLOCK_LOBBY')),
  label TEXT NOT NULL,
  handover_instructions TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_delivery_locations_hostel ON delivery_locations(hostel_id, is_approved, is_active);

CREATE TABLE operating_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  opens_at TIME NOT NULL,
  closes_at TIME NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  CHECK (closes_at > opens_at),
  UNIQUE (campus_id, day_of_week)
);

CREATE TABLE service_closures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  hostel_id UUID REFERENCES hostels(id) ON DELETE CASCADE,
  closure_type TEXT NOT NULL CHECK (closure_type IN ('HOLIDAY', 'TEMPORARY_PAUSE', 'EMERGENCY_SUSPENSION')),
  reason TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sellers (unified abstraction: NIGHTBITE owned vs Canteen Partner)
CREATE TABLE sellers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_type TEXT NOT NULL CHECK (seller_type IN ('NIGHTBITE_OWNED', 'CANTEEN_PARTNER')),
  legal_name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  gstin TEXT,
  fssai_license_number TEXT,
  fssai_valid_until DATE,
  consumer_care_email TEXT NOT NULL,
  consumer_care_phone TEXT NOT NULL,
  registered_address TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL UNIQUE REFERENCES sellers(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  code TEXT NOT NULL UNIQUE,
  kitchen_pickup_label TEXT NOT NULL,
  onboarding_status TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION' CHECK (
    onboarding_status IN ('PENDING_VERIFICATION', 'APPROVED', 'SUSPENDED', 'OFFBOARDED')
  ),
  is_accepting_orders BOOLEAN NOT NULL DEFAULT FALSE,
  max_concurrent_orders INTEGER NOT NULL DEFAULT 15 CHECK (max_concurrent_orders > 0),
  active_order_count INTEGER NOT NULL DEFAULT 0 CHECK (active_order_count >= 0),
  default_prep_minutes INTEGER NOT NULL DEFAULT 15 CHECK (default_prep_minutes > 0),
  settlement_frequency TEXT NOT NULL DEFAULT 'WEEKLY' CHECK (settlement_frequency IN ('WEEKLY', 'BIWEEKLY', 'MANUAL')),
  bank_account_last4 TEXT,
  bank_ifsc TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_partners_campus ON partners(campus_id, onboarding_status, is_accepting_orders);

CREATE TRIGGER trg_partners_updated_at
BEFORE UPDATE ON partners FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE partner_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  partner_role TEXT NOT NULL CHECK (partner_role IN ('canteen_manager', 'canteen_operator')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (partner_id, user_id)
);

CREATE TABLE partner_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('FSSAI_LICENSE', 'GST_CERT', 'CAMPUS_PERMIT', 'IDENTITY_PROOF', 'HYGIENE_AUDIT')),
  storage_bucket TEXT NOT NULL,
  storage_object_key TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED', 'EXPIRED')),
  expires_on DATE,
  verified_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  gstin TEXT,
  fssai_license_number TEXT,
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_email TEXT,
  verification_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'BLOCKED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE commission_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES partners(id) ON DELETE CASCADE,
  campus_id UUID REFERENCES campuses(id) ON DELETE CASCADE,
  commission_bps INTEGER NOT NULL CHECK (commission_bps BETWEEN 0 AND 5000),
  effective_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_until TIMESTAMPTZ,
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
