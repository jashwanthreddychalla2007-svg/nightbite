-- ============================================================================
-- NIGHTBITE — Synthetic Development Seed Data (NON-PRODUCTION)
-- Clearly labeled planning assumptions for LPU / BH13 pilot testing only.
-- ============================================================================

-- 1. Roles
INSERT INTO roles (code, name, description, requires_mfa) VALUES
  ('customer', 'Customer', 'Campus student or resident ordering snacks and meals', FALSE),
  ('rider', 'Delivery Rider', 'Campus runner executing approved pickups and OTP handovers', FALSE),
  ('inventory_operator', 'Inventory Operator', 'Stockroom receiving, FEFO picking, and packing', FALSE),
  ('canteen_operator', 'Canteen Operator', 'Kitchen staff accepting and preparing fresh orders', FALSE),
  ('canteen_manager', 'Canteen Manager', 'Partner manager overseeing menu, capacity, and weekly settlements', TRUE),
  ('support_agent', 'Support Agent', 'Customer grievance and ticket resolution agent', TRUE),
  ('operations_manager', 'Operations Manager', 'Campus dispatch, capacity, and fulfillment supervision', TRUE),
  ('finance_manager', 'Finance Manager', 'Ledger reconciliation, refund approvals, and settlements', TRUE),
  ('campus_manager', 'Campus Manager', 'Campus/hostel zone and service schedule manager', TRUE),
  ('security_admin', 'Security Administrator', 'Audit logs, privacy requests, and access security', TRUE),
  ('super_admin', 'Super Administrator', 'Full platform governance and emergency controls', TRUE)
ON CONFLICT (code) DO NOTHING;

-- 2. Geographic Hierarchy (India -> Punjab -> Phagwara -> LPU -> Main Campus -> BH13)
WITH ins_country AS (
  INSERT INTO countries (iso_code, name, currency_code, default_timezone)
  VALUES ('IN', 'India', 'INR', 'Asia/Kolkata')
  ON CONFLICT (iso_code) DO UPDATE SET name = EXCLUDED.name
  RETURNING id
), ins_state AS (
  INSERT INTO states (country_id, code, name)
  SELECT id, 'PB', 'Punjab' FROM ins_country
  ON CONFLICT (country_id, code) DO UPDATE SET name = EXCLUDED.name
  RETURNING id
), ins_city AS (
  INSERT INTO cities (state_id, name)
  SELECT id, 'Phagwara' FROM ins_state
  ON CONFLICT (state_id, name) DO UPDATE SET name = EXCLUDED.name
  RETURNING id
), ins_univ AS (
  INSERT INTO universities (city_id, code, name, written_permission_status, permission_reference, is_active)
  SELECT id, 'LPU', 'Lovely Professional University', 'PROPOSED_PENDING', 'DRAFT_PILOT_PROPOSAL_ONLY', FALSE FROM ins_city
  ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
  RETURNING id
), ins_campus AS (
  INSERT INTO campuses (university_id, code, name, timezone, is_active)
  SELECT id, 'LPU-MAIN', 'LPU Main Campus (Pilot Configuration)', 'Asia/Kolkata', TRUE FROM ins_univ
  ON CONFLICT (university_id, code) DO UPDATE SET name = EXCLUDED.name
  RETURNING id
), ins_zone AS (
  INSERT INTO service_zones (campus_id, code, name, delivery_fee_paise, min_order_paise, max_active_orders_per_slot, estimated_delivery_min_minutes, estimated_delivery_max_minutes)
  SELECT id, 'BH13-ZONE', 'Boys Hostel 13 Pilot Zone', 1500, 7900, 30, 15, 28 FROM ins_campus
  ON CONFLICT (campus_id, code) DO UPDATE SET delivery_fee_paise = EXCLUDED.delivery_fee_paise
  RETURNING id, campus_id
), ins_hostel AS (
  INSERT INTO hostels (campus_id, code, name, is_pilot, is_serviceable, room_delivery_authorized)
  SELECT campus_id, 'BH13', 'BH13 (Proposed Pilot Hostel)', TRUE, TRUE, FALSE FROM ins_zone
  ON CONFLICT (campus_id, code) DO UPDATE SET is_pilot = TRUE
  RETURNING id, campus_id
)
INSERT INTO delivery_locations (campus_id, hostel_id, service_zone_id, location_type, label, handover_instructions, is_approved)
SELECT h.campus_id, h.id, z.id, 'APPROVED_HOSTEL_GATE', 'BH13 Main Security Gate Handover Point',
       'Collect order at the approved BH13 gate counter after sharing your 6-digit NIGHTBITE handover OTP. Room delivery is not enabled.',
       TRUE
FROM ins_hostel h CROSS JOIN ins_zone z;

-- Operating hours: 18:30 to 22:30 IST (All 7 days, configurable by Campus Manager)
INSERT INTO operating_hours (campus_id, day_of_week, opens_at, closes_at, is_active)
SELECT c.id, d.dow, TIME '18:30:00', TIME '22:30:00', TRUE
FROM campuses c CROSS JOIN generate_series(0, 6) AS d(dow)
WHERE c.code = 'LPU-MAIN'
ON CONFLICT (campus_id, day_of_week) DO NOTHING;

-- 3. Ledger Accounts (Double-entry chart of accounts)
INSERT INTO ledger_accounts (code, name, account_type) VALUES
  ('1010_GATEWAY_CLEARING', 'Payment Gateway Clearing Receivable', 'ASSET'),
  ('1020_BANK_SETTLEMENT', 'NIGHTBITE Operating Bank Account', 'ASSET'),
  ('1200_INVENTORY_ASSET', 'NIGHTBITE Packaged Inventory Asset', 'ASSET'),
  ('2010_PARTNER_PAYABLE', 'Canteen Partner Settlement Liability', 'LIABILITY'),
  ('2020_GST_RETAIL_PAYABLE', 'GST Payable — Retail Packaged Goods', 'LIABILITY'),
  ('2030_GST_SEC9_5_PAYABLE', 'GST Payable — Section 9(5) Restaurant Services', 'LIABILITY'),
  ('2040_REFUND_CLEARING', 'Customer Refunds Payable', 'LIABILITY'),
  ('4010_OWNED_STOCK_REV', 'Revenue — NIGHTBITE Owned Inventory', 'REVENUE'),
  ('4020_COMMISSION_REV', 'Revenue — Partner Marketplace Commission', 'REVENUE'),
  ('4030_DELIVERY_FEE_REV', 'Revenue — Campus Delivery Fees', 'REVENUE'),
  ('5010_COGS_INVENTORY', 'Cost of Goods Sold — Packaged Stock', 'EXPENSE'),
  ('5020_RIDER_PAYOUT_EXP', 'Expense — Rider Delivery Payouts', 'EXPENSE'),
  ('5030_GATEWAY_FEE_EXP', 'Expense — Payment Aggregator Fees', 'EXPENSE'),
  ('5040_DISCOUNT_EXP', 'Expense — Promotional Coupon Discounts', 'EXPENSE')
ON CONFLICT (code) DO NOTHING;

-- 4. Application Settings (Planning Assumptions — Editable in Super Admin)
INSERT INTO application_settings (key, value_json, description, is_public) VALUES
  ('pilot.assumptions', '{"university":"LPU","hostel":"BH13","maxPartnersPerOrder":1,"maxPickupPoints":2,"defaultCommissionBps":1200,"defaultDeliveryFeePaise":1500,"operatingHours":"18:30-22:30 IST","targetAovPaise":20000,"isSyntheticPlanningAssumption":true}'::jsonb, 'Configurable LPU BH13 pilot planning assumptions', TRUE),
  ('grievance.officer', '{"name":"[GRIEVANCE_OFFICER_PENDING_APPOINTMENT]","email":"grievance@nightbite.example","ackHoursSla":48,"resolutionDaysSla":30}'::jsonb, 'Consumer Protection E-Commerce Rules Grievance Officer configuration', TRUE),
  ('entity.legal', '{"legalEntityName":"[LEGAL_ENTITY_PENDING_INCORPORATION]","gstin":"[GSTIN_PENDING]","fssaiCentralLicense":"[FSSAI_CENTRAL_PENDING]","registeredCity":"Phagwara, Punjab, India"}'::jsonb, 'Legal entity disclosures', TRUE)
ON CONFLICT (key) DO NOTHING;

INSERT INTO feature_flags (key, enabled, description) VALUES
  ('checkout.sandbox_mode', TRUE, 'Enable sandbox test-mode payment simulation'),
  ('search.trigram_enabled', TRUE, 'Enable PostgreSQL pg_trgm typo tolerance'),
  ('maintenance_mode', FALSE, 'Emergency site-wide maintenance lock')
ON CONFLICT (key) DO NOTHING;

-- 5. Synthetic Sellers, Partners, Warehouse, Categories & Demo Catalogue
INSERT INTO sellers (id, seller_type, legal_name, display_name, gstin, fssai_license_number, fssai_valid_until, consumer_care_email, consumer_care_phone, registered_address)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'NIGHTBITE_OWNED', '[NIGHTBITE_ENTITY_SYNTHETIC]', 'NIGHTBITE Campus Store', '03SYNTHETIC0001Z1', '10026063000000', DATE '2028-12-31', 'support@nightbite.example', '+91-0000000000', 'Campus Pilot Stockroom, Phagwara, Punjab'),
  ('11111111-1111-4111-8111-111111111102', 'CANTEEN_PARTNER', '[DEMO_CANTEEN_PARTNER_1]', 'Hostel Courtyard Kitchen (Demo)', '03SYNTHETIC0002Z2', '22126063000001', DATE '2027-12-31', 'canteen1@nightbite.example', '+91-0000000001', 'Approved Campus Canteen Block (Demo), LPU')
ON CONFLICT (id) DO NOTHING;

INSERT INTO partners (id, seller_id, campus_id, code, kitchen_pickup_label, onboarding_status, is_accepting_orders, max_concurrent_orders, default_prep_minutes)
SELECT '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111102', c.id, 'COURTYARD-DEMO', 'Canteen Counter 1 (Demo)', 'APPROVED', TRUE, 15, 14
FROM campuses c WHERE c.code = 'LPU-MAIN'
ON CONFLICT (code) DO NOTHING;

INSERT INTO commission_rules (partner_id, campus_id, commission_bps, notes)
SELECT p.id, p.campus_id, 1200, 'Default 12% configurable planning assumption'
FROM partners p WHERE p.code = 'COURTYARD-DEMO';

INSERT INTO warehouses (id, campus_id, code, name, pickup_instructions)
SELECT '33333333-3333-4333-8333-333333333301', c.id, 'WH-LPU-BH13', 'BH13 Pilot Micro-Stockroom (Demo)', 'Pick sealed packaged crates at Zone A rack.'
FROM campuses c WHERE c.code = 'LPU-MAIN'
ON CONFLICT (code) DO NOTHING;

INSERT INTO categories (id, slug, name, sort_order, icon_name) VALUES
  ('44444444-4444-4444-8444-444444444401', 'chips-crisps', 'Chips & Crisps', 1, 'cookie'),
  ('44444444-4444-4444-8444-444444444402', 'chocolates-sweets', 'Chocolates & Sweets', 2, 'candy'),
  ('44444444-4444-4444-8444-444444444403', 'cold-beverages', 'Cold Beverages & Juices', 3, 'cup-soda'),
  ('44444444-4444-4444-8444-444444444404', 'instant-meals', 'Instant Food & Noodles', 4, 'flame'),
  ('44444444-4444-4444-8444-444444444405', 'fresh-meals', 'Fresh Canteen Meals', 5, 'utensils'),
  ('44444444-4444-4444-8444-444444444406', 'study-combos', 'Study Session Combos', 6, 'sparkles')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO allergens (code, name) VALUES
  ('GLUTEN', 'Wheat / Gluten'),
  ('DAIRY', 'Milk / Dairy'),
  ('SOY', 'Soybeans'),
  ('PEANUTS', 'Peanuts')
ON CONFLICT (code) DO NOTHING;

-- Synthetic Packaged & Fresh Catalog Items (Full Legal Metrology + Tax Separation)
INSERT INTO catalog_items (id, sku, slug, name, generic_name, category_id, seller_id, fulfillment_source, description, dietary_type, ingredients_text, storage_requirements, country_of_origin, tax_classification, gst_rate_bps, prep_time_minutes, publication_status)
VALUES
  ('55555555-5555-4555-8555-555555555501', 'NB-SNK-001', 'kettle-masala-chips-90g', 'Kettle Masala Crunch Chips (Demo SKU)', 'Potato Chips', '44444444-4444-4444-8444-444444444401', '11111111-1111-4111-8111-111111111101', 'NIGHTBITE_STOCK', 'Crisp ridged potato chips seasoned with roasted Indian spices.', 'VEG', 'Potatoes, Edible Vegetable Oil (Palmolein), Spice Mix (Chilli, Coriander, Cumin, Black Salt), Iodized Salt.', 'Store in a cool, dry place away from direct sunlight.', 'India', 'PACKAGED_GOODS_GST', 1200, 0, 'PUBLISHED'),
  ('55555555-5555-4555-8555-555555555502', 'NB-BEV-001', 'iced-cold-brew-can-250ml', 'Chilled Cold Brew Coffee Can (Demo SKU)', 'Ready-to-Drink Coffee Beverage', '44444444-4444-4444-8444-444444444403', '11111111-1111-4111-8111-111111111101', 'NIGHTBITE_STOCK', 'Smooth Arabica cold brew brewed for late-night study sessions.', 'VEGAN', 'Water, Arabica Coffee Extract (14%), Cane Sugar.', 'Keep refrigerated between 2C and 6C.', 'India', 'PACKAGED_GOODS_GST', 1800, 0, 'PUBLISHED'),
  ('55555555-5555-4555-8555-555555555503', 'NB-INS-001', 'classic-masala-cup-noodles-70g', 'Hot Cup Masala Noodles (Demo SKU)', 'Instant Noodles Cup', '44444444-4444-4444-8444-444444444404', '11111111-1111-4111-8111-111111111101', 'NIGHTBITE_STOCK', 'Ready in 4 minutes with boiling water. Includes seasoning sachet.', 'VEG', 'Refined Wheat Flour (Maida), Palm Oil, Dehydrated Vegetables, Spice Mix, Salt.', 'Store in a cool, dry hygienic place.', 'India', 'PACKAGED_GOODS_GST', 1200, 0, 'PUBLISHED'),
  ('55555555-5555-4555-8555-555555555504', 'NB-CHO-001', 'dark-roasted-almond-bar-50g', '70% Dark Roasted Almond Bar (Demo SKU)', 'Chocolate Bar', '44444444-4444-4444-8444-444444444402', '11111111-1111-4111-8111-111111111101', 'NIGHTBITE_STOCK', 'Rich dark chocolate studded with roasted California almonds.', 'VEG', 'Cocoa Mass, Sugar, Roasted Almonds (18%), Cocoa Butter, Soy Lecithin.', 'Store below 22C.', 'India', 'PACKAGED_GOODS_GST', 1800, 0, 'PUBLISHED'),
  ('55555555-5555-4555-8555-555555555505', 'CT-MEL-001', 'paneer-tikka-grilled-wrap', 'Paneer Tikka Grilled Wrap (Demo Canteen)', 'Prepared Veg Wrap', '44444444-4444-4444-8444-444444444405', '11111111-1111-4111-8111-111111111102', 'CANTEEN_FRESH', 'Freshly grilled whole-wheat wrap filled with spiced paneer cubes, onions, and mint chutney.', 'VEG', 'Whole Wheat Tortilla, Cottage Cheese (Paneer), Yogurt Marinade, Mint, Spices.', 'Consume fresh within 45 minutes of preparation.', 'India', 'ECO_SEC_9_5_RESTAURANT', 500, 14, 'PUBLISHED'),
  ('55555555-5555-4555-8555-555555555506', 'CT-MEL-002', 'double-cheese-masala-maggi-bowl', 'Double Cheese Masala Maggi Bowl (Demo Canteen)', 'Prepared Noodle Bowl', '44444444-4444-4444-8444-444444444405', '11111111-1111-4111-8111-111111111102', 'CANTEEN_FRESH', 'Campus favorite freshly cooked noodles topped with melted cheddar and sweet corn.', 'VEG', 'Noodles, Cheese Blend, Sweet Corn, Butter, Spice Mix.', 'Consume hot upon handover.', 'India', 'ECO_SEC_9_5_RESTAURANT', 500, 10, 'PUBLISHED')
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (id, catalog_item_id, variant_sku, label, pack_quantity, net_weight_value, net_weight_unit, mrp_paise, selling_price_paise, prior_30d_lowest_paise, unit_price_display)
VALUES
  ('66666666-6666-4666-8666-666666666601', '55555555-5555-4555-8555-555555555501', 'NB-SNK-001-90G', '90g Party Pack', '1 Pack', 90, 'g', 5000, 4500, 4500, '₹50.00 / 100g'),
  ('66666666-6666-4666-8666-666666666602', '55555555-5555-4555-8555-555555555502', 'NB-BEV-001-250ML', '250ml Chilled Can', '1 Can', 250, 'ml', 8500, 7900, 7900, '₹31.60 / 100ml'),
  ('66666666-6666-4666-8666-666666666603', '55555555-5555-4555-8555-555555555503', 'NB-INS-001-70G', '70g Cup', '1 Cup', 70, 'g', 5000, 4800, 4800, '₹68.57 / 100g'),
  ('66666666-6666-4666-8666-666666666604', '55555555-5555-4555-8555-555555555504', 'NB-CHO-001-50G', '50g Bar', '1 Bar', 50, 'g', 9000, 8200, 8200, '₹164.00 / 100g'),
  ('66666666-6666-4666-8666-666666666605', '55555555-5555-4555-8555-555555555505', 'CT-MEL-001-STD', 'Standard Single Wrap', '1 Wrap', 220, 'g', 11900, 11900, 11900, '₹54.09 / 100g'),
  ('66666666-6666-4666-8666-666666666606', '55555555-5555-4555-8555-555555555506', 'CT-MEL-002-BOWL', 'Regular Bowl', '1 Bowl', 250, 'g', 9900, 9900, 9900, '₹39.60 / 100g')
ON CONFLICT (variant_sku) DO NOTHING;

-- Make all 6 variants available on LPU-MAIN
INSERT INTO seller_offers (seller_id, campus_id, variant_id, offer_price_paise, prior_30d_lowest_paise, is_available)
SELECT ci.seller_id, c.id, pv.id, pv.selling_price_paise, pv.prior_30d_lowest_paise, TRUE
FROM product_variants pv
JOIN catalog_items ci ON ci.id = pv.catalog_item_id
CROSS JOIN campuses c
WHERE c.code = 'LPU-MAIN'
ON CONFLICT (seller_id, campus_id, variant_id) DO NOTHING;

-- Stock Batches & Balances for NIGHTBITE_STOCK items (FEFO)
INSERT INTO inventory_batches (warehouse_id, variant_id, batch_code, manufactured_on, expiry_date, unit_cost_paise, quantity_received, quantity_available, status)
SELECT '33333333-3333-4333-8333-333333333301', pv.id, 'DEMO-BATCH-' || right(pv.variant_sku, 3), DATE '2026-11-01', DATE '2027-06-30', (pv.selling_price_paise * 70 / 100), 40, 40, 'ACTIVE'
FROM product_variants pv
JOIN catalog_items ci ON ci.id = pv.catalog_item_id
WHERE ci.fulfillment_source = 'NIGHTBITE_STOCK'
ON CONFLICT DO NOTHING;

INSERT INTO inventory_balances (warehouse_id, variant_id, quantity_on_hand, quantity_reserved, reorder_threshold)
SELECT '33333333-3333-4333-8333-333333333301', pv.id, 40, 0, 10
FROM product_variants pv
JOIN catalog_items ci ON ci.id = pv.catalog_item_id
WHERE ci.fulfillment_source = 'NIGHTBITE_STOCK'
ON CONFLICT DO NOTHING;

-- 6. Synthetic Coupons, Collections, Banners, Allergens & Meal Customizations
INSERT INTO coupons (code, discount_type, discount_value, max_discount_paise, min_order_paise, first_order_only, max_redemptions_per_user, starts_at, ends_at, is_active)
VALUES
  ('WELCOME20', 'PERCENT_BPS', 2000, 4000, 9900, TRUE, 1, NOW() - INTERVAL '1 day', NOW() + INTERVAL '90 days', TRUE),
  ('STUDY50', 'FLAT_PAISE', 2500, 2500, 14900, FALSE, 3, NOW() - INTERVAL '1 day', NOW() + INTERVAL '90 days', TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO collections (slug, title, subtitle, collection_type, sort_order) VALUES
  ('study-session', 'Late-Night Study Fuel', 'Chilled cold brew & crisp snacks ready in minutes', 'STUDY_SESSION', 1),
  ('student-budget', 'Under ₹85 Student Picks', 'Everyday snacks and instant cups at student-friendly prices', 'STUDENT_BUDGET', 2),
  ('exam-season', 'Exam-Week Fuel Bundles', 'Combine packaged snacks with hot canteen meals in one cart', 'EXAM_SEASON', 3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO collection_items (collection_id, catalog_item_id, sort_order)
SELECT col.id, ci.id, 1
FROM collections col, catalog_items ci
WHERE col.slug = 'study-session' AND ci.sku IN ('NB-BEV-001', 'NB-SNK-001', 'NB-CHO-001')
ON CONFLICT DO NOTHING;

UPDATE product_variants
SET customization_schema = '[
  {"key":"spiceLevel","label":"Spice Level","options":["Mild","Medium","Spicy"]},
  {"key":"cutlery","label":"Cutlery","options":["No Cutlery (Eco)","Include Spoon/Napkin"]}
]'::jsonb
WHERE variant_sku IN ('CT-MEL-001-STD', 'CT-MEL-002-BOWL');
