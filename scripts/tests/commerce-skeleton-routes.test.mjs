import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(path) {
  return readFileSync(path, 'utf8');
}

test('commerce routes keep static pages while checkout uses the external API service', () => {
  for (const file of [
    'src/app/login/page.tsx',
    'src/app/register/page.tsx',
    'src/app/checkout/page.tsx',
    'src/app/checkout/success/page.tsx',
    'src/app/account/page.tsx',
    'src/app/account/orders/page.tsx'
  ]) {
    assert.equal(existsSync(file), true, `${file} should exist`);
  }
  for (const path of ['src/app/api/checkout', 'src/app/api/orders']) {
    assert.equal(existsSync(path), false, `${path} must stay outside the static Next.js export`);
  }
});

test('auth remains local-only and does not persist plaintext passwords', () => {
  const client = read('src/components/DemoAuthClient.tsx');
  assert.match(client, /DEMO_SESSION_STORAGE_KEY/);
  assert.match(client, /validateDemoAuthInput/);
  assert.doesNotMatch(client, /localStorage\.setItem\([^,]+,\s*form\.password/);
  assert.doesNotMatch(client, /fetch\(/);
});

test('checkout page retains cart review without a live payment integration', () => {
  const page = read('src/app/checkout/page.tsx');
  const client = read('src/components/CheckoutClient.tsx');
  const status = read('src/components/CheckoutSimulationStatusClient.tsx');

  assert.match(page, /CheckoutClient/);
  assert.match(client, /Payment checkout is temporarily unavailable\./);
  assert.match(client, /CART_STORAGE_KEY/);
  assert.doesNotMatch(client, /Stripe|EmbeddedCheckout|\/api\/checkout\//);
  assert.doesNotMatch(status, /Stripe|\/api\/checkout\/session-status/);
  assert.doesNotMatch(client, /cc-number|cc-csc|cardNumber/);
  assert.doesNotMatch(client, /AcceptUI|opaqueData/);
});

test('storefront links account and live checkout', () => {
  const storefront = read('src/components/StorefrontClient.tsx');
  assert.match(storefront, /href="\/account"/);
  assert.match(storefront, /href="\/checkout"/);
  assert.match(storefront, /Continue to checkout/);
  assert.doesNotMatch(storefront, /demo checkout|simulated checkout/i);
});

test('static export configuration remains unchanged', () => {
  const config = read('next.config.js');
  assert.match(config, /output:\s*'export'/);
  assert.match(config, /unoptimized:\s*true/);
});
