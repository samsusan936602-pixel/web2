CREATE TABLE IF NOT EXISTS commerce_orders (
  id uuid PRIMARY KEY,
  public_token uuid NOT NULL UNIQUE,
  order_number text NOT NULL UNIQUE,
  status text NOT NULL,
  email text NOT NULL,
  shipping_address jsonb NOT NULL,
  customer_ip inet,
  currency char(3) NOT NULL DEFAULT 'USD',
  subtotal_cents integer NOT NULL CHECK (subtotal_cents >= 0),
  shipping_cents integer NOT NULL CHECK (shipping_cents >= 0),
  tax_cents integer NOT NULL CHECK (tax_cents >= 0),
  total_cents integer NOT NULL CHECK (total_cents >= 0),
  tax_status text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS commerce_order_items (
  id bigserial PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES commerce_orders(id) ON DELETE CASCADE,
  product_id text NOT NULL,
  variant_id text NOT NULL,
  sku text NOT NULL,
  title text NOT NULL,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 9),
  unit_price_cents integer NOT NULL CHECK (unit_price_cents >= 0),
  line_total_cents integer NOT NULL CHECK (line_total_cents >= 0),
  currency char(3) NOT NULL DEFAULT 'USD',
  image text,
  selected_options jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS commerce_payment_attempts (
  id uuid PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES commerce_orders(id) ON DELETE CASCADE,
  idempotency_key text NOT NULL,
  status text NOT NULL,
  response_code text,
  transaction_id text UNIQUE,
  auth_code text,
  account_type text,
  account_last4 varchar(4),
  public_message text,
  created_at timestamptz NOT NULL,
  completed_at timestamptz,
  UNIQUE (order_id, idempotency_key)
);

CREATE TABLE IF NOT EXISTS commerce_webhook_events (
  id bigserial PRIMARY KEY,
  notification_id text NOT NULL UNIQUE,
  event_type text NOT NULL,
  transaction_id text,
  resulting_status text,
  received_at timestamptz NOT NULL,
  processed_at timestamptz
);

CREATE TABLE IF NOT EXISTS commerce_tax_records (
  id bigserial PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES commerce_orders(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'taxjar',
  calculation_status text NOT NULL,
  tax_cents integer NOT NULL CHECK (tax_cents >= 0),
  created_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS commerce_orders_status_idx
  ON commerce_orders(status, created_at DESC);

CREATE INDEX IF NOT EXISTS commerce_payment_attempts_order_idx
  ON commerce_payment_attempts(order_id, created_at DESC);

CREATE INDEX IF NOT EXISTS commerce_webhook_transaction_idx
  ON commerce_webhook_events(transaction_id);
