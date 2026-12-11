import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/nightbite_dev',
  max: 5,
});

const MAX_ATTEMPTS = 5;

async function releaseExpiredReservations(): Promise<void> {
  const res = await pool.query<{ fn_release_expired_reservations: number }>('SELECT fn_release_expired_reservations()');
  const released = res.rows[0]?.fn_release_expired_reservations ?? 0;
  if (released > 0) {
    console.info(JSON.stringify({ level: 'info', event: 'RESERVATIONS_RELEASED', count: released, ts: new Date().toISOString() }));
  }
}

async function processOutboxBatch(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const events = await client.query<{
      id: string;
      event_type: string;
      aggregate_id: string;
      payload_json: Record<string, unknown>;
      attempts: number;
    }>(
      `SELECT id, event_type, aggregate_id, payload_json, attempts
       FROM outbox_events
       WHERE status = 'PENDING' AND next_attempt_at <= NOW()
       ORDER BY created_at ASC
       LIMIT 20
       FOR UPDATE SKIP LOCKED`,
    );

    for (const ev of events.rows) {
      try {
        if (ev.event_type === 'ORDER_CONFIRMED') {
          // Insert lock-screen-safe transactional notification (never exposes personal/item details on lockscreen)
          await client.query(
            `INSERT INTO notifications (user_id, channel, category, title, body_lockscreen_safe, deep_link_path, dedup_key)
             SELECT customer_id, 'PUSH', 'TRANSACTIONAL_ORDER', 'NIGHTBITE Order Confirmed',
                    'Your order #' || order_number || ' is confirmed and queued for preparation.',
                    '/orders/' || id::text,
                    'order-confirmed:' || id::text
             FROM orders WHERE id = $1
             ON CONFLICT (dedup_key) DO NOTHING`,
            [ev.aggregate_id],
          );
        }
        await client.query(`UPDATE outbox_events SET status = 'DISPATCHED' WHERE id = $1`, [ev.id]);
      } catch (err) {
        const nextAttempt = ev.attempts + 1;
        const status = nextAttempt >= MAX_ATTEMPTS ? 'DEAD_LETTER' : 'PENDING';
        await client.query(
          `UPDATE outbox_events
           SET status = $2, attempts = $3, next_attempt_at = NOW() + make_interval(secs => $4), last_error = $5
           WHERE id = $1`,
          [ev.id, status, nextAttempt, Math.min(300, 5 * 2 ** nextAttempt), err instanceof Error ? err.message : 'dispatch_error'],
        );
      }
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(JSON.stringify({ level: 'error', event: 'OUTBOX_BATCH_FAILED', ts: new Date().toISOString() }));
  } finally {
    client.release();
  }
}

async function runLoop(): Promise<void> {
  console.info(JSON.stringify({ level: 'info', event: 'NIGHTBITE_WORKER_STARTED', tz: process.env.TZ ?? 'Asia/Kolkata' }));
  while (true) {
    await releaseExpiredReservations();
    await processOutboxBatch();
    await new Promise((r) => setTimeout(r, 5000));
  }
}

runLoop().catch((err) => {
  console.error('Worker fatal error', err);
  process.exit(1);
});
