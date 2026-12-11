-- ============================================================================
-- NIGHTBITE — Core PostgreSQL Stored Functions & Triggers
-- ============================================================================

-- 1. Atomic FEFO Stock Reservation (prevents overselling & blocks expired/quarantined stock)
CREATE OR REPLACE FUNCTION fn_reserve_inventory_fefo(
  p_order_id UUID,
  p_warehouse_id UUID,
  p_variant_id UUID,
  p_qty INTEGER,
  p_ttl_minutes INTEGER DEFAULT 15
) RETURNS TABLE(batch_id UUID, reserved_qty INTEGER) AS $$
DECLARE
  v_remaining INTEGER := p_qty;
  v_batch RECORD;
  v_take INTEGER;
BEGIN
  IF p_qty <= 0 THEN
    RAISE EXCEPTION 'Reservation quantity must be positive';
  END IF;

  -- Lock balance row first to serialize concurrent purchases of final units
  PERFORM 1 FROM inventory_balances
  WHERE warehouse_id = p_warehouse_id AND variant_id = p_variant_id
  FOR UPDATE;

  FOR v_batch IN
    SELECT id, quantity_available
    FROM inventory_batches
    WHERE warehouse_id = p_warehouse_id
      AND variant_id = p_variant_id
      AND status = 'ACTIVE'
      AND expiry_date > CURRENT_DATE
      AND quantity_available > 0
    ORDER BY expiry_date ASC, received_at ASC
    FOR UPDATE
  LOOP
    EXIT WHEN v_remaining <= 0;
    v_take := LEAST(v_batch.quantity_available, v_remaining);

    UPDATE inventory_batches
    SET quantity_available = quantity_available - v_take,
        quantity_reserved = quantity_reserved + v_take
    WHERE id = v_batch.id;

    INSERT INTO inventory_reservations (order_id, warehouse_id, batch_id, variant_id, quantity, status, expires_at)
    VALUES (p_order_id, p_warehouse_id, v_batch.id, p_variant_id, v_take, 'RESERVED', NOW() + make_interval(mins => p_ttl_minutes));

    INSERT INTO inventory_movements (warehouse_id, batch_id, variant_id, movement_type, quantity_delta, reference_type, reference_id, reason)
    VALUES (p_warehouse_id, v_batch.id, p_variant_id, 'RESERVE', -v_take, 'order', p_order_id, 'FEFO checkout reservation');

    v_remaining := v_remaining - v_take;
    batch_id := v_batch.id;
    reserved_qty := v_take;
    RETURN NEXT;
  END LOOP;

  IF v_remaining > 0 THEN
    RAISE EXCEPTION 'INSUFFICIENT_SELLABLE_STOCK for variant % (short by %)', p_variant_id, v_remaining;
  END IF;

  UPDATE inventory_balances
  SET quantity_reserved = quantity_reserved + p_qty,
      updated_at = NOW()
  WHERE warehouse_id = p_warehouse_id AND variant_id = p_variant_id;
END;
$$ LANGUAGE plpgsql;

-- 2. Release Expired Reservations safely
CREATE OR REPLACE FUNCTION fn_release_expired_reservations()
RETURNS INTEGER AS $$
DECLARE
  v_res RECORD;
  v_count INTEGER := 0;
BEGIN
  FOR v_res IN
    SELECT * FROM inventory_reservations
    WHERE status = 'RESERVED' AND expires_at <= NOW()
    FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE inventory_batches
    SET quantity_available = quantity_available + v_res.quantity,
        quantity_reserved = GREATEST(0, quantity_reserved - v_res.quantity)
    WHERE id = v_res.batch_id;

    UPDATE inventory_balances
    SET quantity_reserved = GREATEST(0, quantity_reserved - v_res.quantity),
        updated_at = NOW()
    WHERE warehouse_id = v_res.warehouse_id AND variant_id = v_res.variant_id;

    UPDATE inventory_reservations
    SET status = 'EXPIRED', updated_at = NOW()
    WHERE id = v_res.id;

    INSERT INTO inventory_movements (warehouse_id, batch_id, variant_id, movement_type, quantity_delta, reference_type, reference_id, reason)
    VALUES (v_res.warehouse_id, v_res.batch_id, v_res.variant_id, 'RELEASE', v_res.quantity, 'order', v_res.order_id, 'Reservation expired');

    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- 3. Search Catalog (PostgreSQL FTS + Trigram typo tolerance, serviceability-filtered)
CREATE OR REPLACE FUNCTION fn_search_catalog(
  p_campus_id UUID,
  p_query TEXT,
  p_dietary TEXT DEFAULT NULL,
  p_max_prep_minutes INTEGER DEFAULT NULL,
  p_limit INTEGER DEFAULT 24,
  p_offset INTEGER DEFAULT 0
) RETURNS TABLE(
  catalog_item_id UUID,
  sku TEXT,
  name TEXT,
  fulfillment_source TEXT,
  dietary_type TEXT,
  prep_time_minutes INTEGER,
  is_sponsored BOOLEAN,
  rank_score REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ci.id,
    ci.sku,
    ci.name,
    ci.fulfillment_source,
    ci.dietary_type,
    ci.prep_time_minutes,
    ci.is_sponsored,
    (
      COALESCE(ts_rank_cd(ci.search_tsv, plainto_tsquery('english', p_query)), 0) * 2.0 +
      similarity(ci.name, p_query)
    )::REAL AS rank_score
  FROM catalog_items ci
  JOIN product_variants pv ON pv.catalog_item_id = ci.id AND pv.is_active = TRUE
  JOIN seller_offers so ON so.variant_id = pv.id AND so.campus_id = p_campus_id AND so.is_available = TRUE
  WHERE ci.publication_status = 'PUBLISHED'
    AND (p_dietary IS NULL OR ci.dietary_type = p_dietary)
    AND (p_max_prep_minutes IS NULL OR ci.prep_time_minutes <= p_max_prep_minutes)
    AND (
      trim(coalesce(p_query, '')) = ''
      OR ci.search_tsv @@ plainto_tsquery('english', p_query)
      OR similarity(ci.name, p_query) > 0.22
      OR ci.name ILIKE '%' || p_query || '%'
    )
  GROUP BY ci.id
  ORDER BY rank_score DESC, ci.name ASC
  LIMIT LEAST(p_limit, 60)
  OFFSET GREATEST(p_offset, 0);
END;
$$ LANGUAGE plpgsql STABLE;

-- 4. Account Deletion Anonymizer (DPDP & Google Play Compliance)
CREATE OR REPLACE FUNCTION fn_execute_account_deletion(p_user_id UUID)
RETURNS VOID AS $$
DECLARE
  v_open_orders INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_open_orders
  FROM orders
  WHERE customer_id = p_user_id
    AND order_status NOT IN ('DELIVERED', 'CANCELLED', 'FAILED_REFUNDED');

  IF v_open_orders > 0 THEN
    UPDATE account_deletion_requests
    SET status = 'BLOCKED_OPEN_ORDERS',
        blocker_reason = 'Active orders or pending settlements exist'
    WHERE user_id = p_user_id AND status = 'PENDING_CHECK';
    RAISE EXCEPTION 'ACCOUNT_DELETION_BLOCKED_OPEN_ORDERS';
  END IF;

  INSERT INTO deleted_account_tombstones(user_id_sha256)
  VALUES (encode(digest(p_user_id::text, 'sha256'), 'hex'))
  ON CONFLICT DO NOTHING;

  DELETE FROM carts WHERE user_id = p_user_id;
  DELETE FROM favorites WHERE user_id = p_user_id;
  DELETE FROM user_preferences WHERE user_id = p_user_id;
  DELETE FROM notification_preferences WHERE user_id = p_user_id;
  DELETE FROM notifications WHERE user_id = p_user_id;

  UPDATE profiles
  SET full_name = 'Deleted User',
      email = NULL,
      phone_e164 = NULL,
      account_status = 'DELETED',
      deleted_at = NOW()
  WHERE id = p_user_id;

  UPDATE account_deletion_requests
  SET status = 'COMPLETED',
      completed_at = NOW()
  WHERE user_id = p_user_id AND status IN ('PENDING_CHECK', 'PROCESSING');
END;
$$ LANGUAGE plpgsql;
