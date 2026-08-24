import { readFile } from 'node:fs/promises';
import pg from 'pg';

const { Pool } = pg;

export function createMemoryOrderRepository() {
  const orders = new Map();
  const attempts = new Map();
  const webhooks = new Set();

  function copy(value) {
    return value ? structuredClone(value) : value;
  }

  return {
    async createQuote(order) {
      orders.set(order.publicToken, copy(order));
      return copy(order);
    },

    async getByPublicToken(publicToken) {
      return copy(orders.get(publicToken));
    },

    async claimPayment({ publicToken, idempotencyKey, now }) {
      const order = orders.get(publicToken);
      if (!order) return { kind: 'not_found' };
      const attemptKey = `${order.id}:${idempotencyKey}`;
      const attempt = attempts.get(attemptKey);
      if (attempt?.result) return { kind: 'existing', order: copy(order) };
      if (['paid', 'payment_review', 'voided', 'refunded', 'chargeback'].includes(order.status)) {
        return { kind: 'existing', order: copy(order) };
      }
      if (new Date(order.expiresAt).getTime() <= new Date(now).getTime()) {
        order.status = 'quote_expired';
        return { kind: 'expired', order: copy(order) };
      }
      if (order.status === 'payment_processing') return { kind: 'processing', order: copy(order) };

      order.status = 'payment_processing';
      order.updatedAt = now;
      attempts.set(attemptKey, { idempotencyKey, result: null });
      return { kind: 'claimed', order: copy(order) };
    },

    async completePayment({ publicToken, idempotencyKey, result, now }) {
      const order = orders.get(publicToken);
      if (!order) throw new Error('Order not found.');
      const attemptKey = `${order.id}:${idempotencyKey}`;
      const attempt = attempts.get(attemptKey) || { idempotencyKey, result: null };
      if (attempt.result) return copy(order);

      order.status = result.status;
      order.payment = {
        transactionId: result.transactionId || '',
        responseCode: result.responseCode || '',
        authCode: result.authCode || '',
        accountType: result.accountType || '',
        accountLast4: result.accountLast4 || '',
        message: result.message
      };
      order.updatedAt = now;
      attempt.result = copy(result);
      attempts.set(attemptKey, attempt);
      return copy(order);
    },

    async applyWebhook({ notificationId, eventType, transactionId, status, now }) {
      if (webhooks.has(notificationId)) return { duplicate: true };
      webhooks.add(notificationId);
      const order = [...orders.values()].find(
        (candidate) => candidate.payment?.transactionId === transactionId
      );
      if (order && status) {
        order.status = status;
        order.updatedAt = now;
      }
      return { duplicate: false, order: copy(order), eventType };
    },

    async close() {}
  };
}

function rowToOrder(row, lines) {
  if (!row) return null;
  return {
    id: row.id,
    publicToken: row.public_token,
    orderNumber: row.order_number,
    status: row.status,
    email: row.email,
    address: row.shipping_address,
    customerIp: row.customer_ip || '',
    currency: row.currency,
    lines,
    subtotalCents: row.subtotal_cents,
    shippingCents: row.shipping_cents,
    taxCents: row.tax_cents,
    taxStatus: row.tax_status,
    totalCents: row.total_cents,
    expiresAt: new Date(row.expires_at).toISOString(),
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    payment: row.payment_status ? {
      status: row.payment_status,
      transactionId: row.transaction_id || '',
      responseCode: row.response_code || '',
      authCode: row.auth_code || '',
      accountType: row.account_type || '',
      accountLast4: row.account_last4 || '',
      message: row.public_message || ''
    } : undefined
  };
}

async function loadOrder(client, column, value, { forUpdate = false } = {}) {
  const allowedColumns = new Set(['o.public_token', 'o.id']);
  if (!allowedColumns.has(column)) throw new Error('Invalid order lookup.');
  const lock = forUpdate ? ' FOR UPDATE OF o' : '';
  const result = await client.query(
    `SELECT o.*,
       pa.status AS payment_status,
       pa.transaction_id,
       pa.response_code,
       pa.auth_code,
       pa.account_type,
       pa.account_last4,
       pa.public_message
     FROM commerce_orders o
     LEFT JOIN LATERAL (
       SELECT *
       FROM commerce_payment_attempts
       WHERE order_id = o.id AND completed_at IS NOT NULL
       ORDER BY completed_at DESC
       LIMIT 1
     ) pa ON true
     WHERE ${column} = $1${lock}`,
    [value]
  );
  const row = result.rows[0];
  if (!row) return null;
  const itemResult = await client.query(
    `SELECT product_id, variant_id, sku, title, quantity, unit_price_cents,
       line_total_cents, currency, image, selected_options
     FROM commerce_order_items
     WHERE order_id = $1
     ORDER BY id`,
    [row.id]
  );
  const lines = itemResult.rows.map((item) => ({
    productId: item.product_id,
    variantId: item.variant_id,
    sku: item.sku,
    title: item.title,
    quantity: item.quantity,
    unitPriceCents: item.unit_price_cents,
    lineTotalCents: item.line_total_cents,
    currency: item.currency,
    image: item.image,
    selectedOptions: item.selected_options
  }));
  return rowToOrder(row, lines);
}

export function createPostgresPool({
  connectionString,
  ssl = process.env.NODE_ENV === 'production',
  sslCa = ''
} = {}) {
  if (!connectionString) throw new Error('DATABASE_URL is required.');
  return new Pool({
    connectionString,
    ssl: ssl ? {
      rejectUnauthorized: true,
      ...(sslCa ? { ca: sslCa } : {})
    } : false,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
  });
}

export async function runCommerceMigrations(pool) {
  const migrationUrl = new URL('./migrations/001_commerce.sql', import.meta.url);
  const sql = await readFile(migrationUrl, 'utf8');
  await pool.query(sql);
}

export function createPostgresOrderRepository({ pool, randomUUID }) {
  if (!pool) throw new Error('PostgreSQL pool is required.');
  if (!randomUUID) throw new Error('UUID generator is required.');

  return {
    async createQuote(order) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(
          `INSERT INTO commerce_orders (
             id, public_token, order_number, status, email, shipping_address,
             customer_ip, currency, subtotal_cents, shipping_cents, tax_cents,
             total_cents, tax_status, expires_at, created_at, updated_at
           ) VALUES (
             $1, $2, $3, $4, $5, $6::jsonb, NULLIF($7, '')::inet, $8,
             $9, $10, $11, $12, $13, $14, $15, $16
           )`,
          [
            order.id,
            order.publicToken,
            order.orderNumber,
            order.status,
            order.email,
            JSON.stringify(order.address),
            order.customerIp,
            order.currency,
            order.subtotalCents,
            order.shippingCents,
            order.taxCents,
            order.totalCents,
            order.taxStatus,
            order.expiresAt,
            order.createdAt,
            order.updatedAt
          ]
        );
        for (const line of order.lines) {
          await client.query(
            `INSERT INTO commerce_order_items (
               order_id, product_id, variant_id, sku, title, quantity,
               unit_price_cents, line_total_cents, currency, image, selected_options
             ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)`,
            [
              order.id,
              line.productId,
              line.variantId,
              line.sku,
              line.title,
              line.quantity,
              line.unitPriceCents,
              line.lineTotalCents,
              line.currency,
              line.image,
              JSON.stringify(line.selectedOptions)
            ]
          );
        }
        await client.query(
          `INSERT INTO commerce_tax_records (
             order_id, calculation_status, tax_cents, created_at
           ) VALUES ($1, $2, $3, $4)`,
          [order.id, order.taxStatus, order.taxCents, order.createdAt]
        );
        await client.query('COMMIT');
        return order;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },

    async getByPublicToken(publicToken) {
      return loadOrder(pool, 'o.public_token', publicToken);
    },

    async claimPayment({ publicToken, idempotencyKey, now }) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const order = await loadOrder(client, 'o.public_token', publicToken, { forUpdate: true });
        if (!order) {
          await client.query('ROLLBACK');
          return { kind: 'not_found' };
        }
        const attempt = await client.query(
          `SELECT status, completed_at
           FROM commerce_payment_attempts
           WHERE order_id = $1 AND idempotency_key = $2`,
          [order.id, idempotencyKey]
        );
        if (attempt.rows[0]?.completed_at) {
          await client.query('COMMIT');
          return { kind: 'existing', order: await loadOrder(pool, 'o.public_token', publicToken) };
        }
        if (['paid', 'payment_review', 'voided', 'refunded', 'chargeback'].includes(order.status)) {
          await client.query('COMMIT');
          return { kind: 'existing', order };
        }
        if (new Date(order.expiresAt).getTime() <= new Date(now).getTime()) {
          await client.query(
            `UPDATE commerce_orders SET status = 'quote_expired', updated_at = $2 WHERE id = $1`,
            [order.id, now]
          );
          await client.query('COMMIT');
          return { kind: 'expired', order: { ...order, status: 'quote_expired' } };
        }
        if (order.status === 'payment_processing') {
          await client.query('COMMIT');
          return { kind: 'processing', order };
        }
        await client.query(
          `INSERT INTO commerce_payment_attempts (
             id, order_id, idempotency_key, status, created_at
           ) VALUES ($1, $2, $3, 'payment_processing', $4)`,
          [randomUUID(), order.id, idempotencyKey, now]
        );
        await client.query(
          `UPDATE commerce_orders SET status = 'payment_processing', updated_at = $2 WHERE id = $1`,
          [order.id, now]
        );
        await client.query('COMMIT');
        return { kind: 'claimed', order: { ...order, status: 'payment_processing', updatedAt: now } };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },

    async completePayment({ publicToken, idempotencyKey, result, now }) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const order = await loadOrder(client, 'o.public_token', publicToken, { forUpdate: true });
        if (!order) throw new Error('Order not found.');
        await client.query(
          `INSERT INTO commerce_payment_attempts (
             id, order_id, idempotency_key, status, response_code,
             transaction_id, auth_code, account_type, account_last4,
             public_message, created_at, completed_at
           ) VALUES (
             gen_random_uuid(), $1, $2, $3, $4, NULLIF($5, ''),
             NULLIF($6, ''), NULLIF($7, ''), NULLIF($8, ''), $9, $10, $10
           )
           ON CONFLICT (order_id, idempotency_key) DO UPDATE
           SET status = EXCLUDED.status,
               response_code = EXCLUDED.response_code,
               transaction_id = EXCLUDED.transaction_id,
               auth_code = EXCLUDED.auth_code,
               account_type = EXCLUDED.account_type,
               account_last4 = EXCLUDED.account_last4,
               public_message = EXCLUDED.public_message,
               completed_at = EXCLUDED.completed_at`,
          [
            order.id,
            idempotencyKey,
            result.status,
            result.responseCode,
            result.transactionId,
            result.authCode,
            result.accountType,
            result.accountLast4,
            result.message,
            now
          ]
        );
        await client.query(
          `UPDATE commerce_orders SET status = $2, updated_at = $3 WHERE id = $1`,
          [order.id, result.status, now]
        );
        await client.query('COMMIT');
        return loadOrder(pool, 'o.public_token', publicToken);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },

    async applyWebhook({ notificationId, eventType, transactionId, status, now }) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const inserted = await client.query(
          `INSERT INTO commerce_webhook_events (
             notification_id, event_type, transaction_id, resulting_status,
             received_at, processed_at
           ) VALUES ($1, $2, NULLIF($3, ''), NULLIF($4, ''), $5, $5)
           ON CONFLICT (notification_id) DO NOTHING
           RETURNING notification_id`,
          [notificationId, eventType, transactionId, status, now]
        );
        if (!inserted.rowCount) {
          await client.query('COMMIT');
          return { duplicate: true };
        }
        if (transactionId && status) {
          await client.query(
            `UPDATE commerce_orders o
             SET status = $2, updated_at = $3
             FROM commerce_payment_attempts pa
             WHERE pa.order_id = o.id AND pa.transaction_id = $1`,
            [transactionId, status, now]
          );
        }
        await client.query('COMMIT');
        return { duplicate: false };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },

    async close() {
      await pool.end();
    }
  };
}
