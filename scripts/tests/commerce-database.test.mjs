import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createPostgresPool } from '../../server/commerce/order-repository.mjs';

test('commerce schema enforces public-token, transaction, webhook, and idempotency uniqueness', () => {
  const sql = readFileSync('server/commerce/migrations/001_commerce.sql', 'utf8');

  for (const required of [
    /create table if not exists commerce_orders/i,
    /public_token\s+uuid\s+not null\s+unique/i,
    /create table if not exists commerce_order_items/i,
    /create table if not exists commerce_payment_attempts/i,
    /unique\s*\(\s*order_id\s*,\s*idempotency_key\s*\)/i,
    /transaction_id\s+text\s+unique/i,
    /create table if not exists commerce_webhook_events/i,
    /notification_id\s+text\s+not null\s+unique/i,
    /create table if not exists commerce_tax_records/i
  ]) {
    assert.match(sql, required);
  }

  for (const forbidden of ['card_number', 'card_cvc', 'card_code', 'opaque_data', 'data_value']) {
    assert.equal(sql.toLowerCase().includes(forbidden), false, `${forbidden} must never be persisted`);
  }
});

test('PostgreSQL pool can pin TLS to the configured RDS CA bundle', async () => {
  const pool = createPostgresPool({
    connectionString: 'postgresql://commerce:secret@db.example.com/kayvora',
    ssl: true,
    sslCa: 'test-rds-ca'
  });
  assert.deepEqual(pool.options.ssl, {
    rejectUnauthorized: true,
    ca: 'test-rds-ca'
  });
  await pool.end();
});
