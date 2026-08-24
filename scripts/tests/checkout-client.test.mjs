import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('checkout UI mounts Stripe embedded checkout and never renders raw card or address fields', () => {
  const statusSource = readFileSync(
    'src/components/CheckoutSimulationStatusClient.tsx',
    'utf8'
  );
  const source = [
    readFileSync('src/components/CheckoutClient.tsx', 'utf8'),
    statusSource
  ].join('\n');

  for (const expected of [
    '@stripe/react-stripe-js',
    '@stripe/stripe-js',
    'EmbeddedCheckoutProvider',
    'EmbeddedCheckout',
    'loadStripe',
    '/api/checkout/config',
    '/api/checkout/session',
    '/api/checkout/session-status',
    'Your cart is empty'
  ]) {
    assert.match(source, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  for (const forbidden of [
    'AcceptUI',
    'handleAuthorizeNetResponse',
    'opaqueData',
    'cardNumber',
    'cc-number',
    'cc-csc',
    'firstName',
    'lastName',
    'postalCode',
    'street-address'
  ]) {
    assert.equal(source.includes(forbidden), false, `${forbidden} must not be collected by KAYVORA checkout`);
  }
});

test('checkout sends only product identity and quantity when creating a Stripe session', () => {
  const source = readFileSync('src/components/CheckoutClient.tsx', 'utf8');
  const payloadFunction = source.match(/function stripeCartPayload[\s\S]*?\n}\n/);

  assert.ok(payloadFunction, 'stripe cart payload function must exist');
  assert.match(payloadFunction[0], /productId/);
  assert.match(payloadFunction[0], /variantId/);
  assert.match(payloadFunction[0], /quantity/);
  for (const forbidden of ['unitPrice', 'title:', 'sourceUrl', 'image:']) {
    assert.equal(payloadFunction[0].includes(forbidden), false);
  }
});

test('checkout success page reads Stripe session status and clears paid carts', () => {
  const source = readFileSync('src/components/CheckoutSimulationStatusClient.tsx', 'utf8');

  assert.match(source, /session_id/);
  assert.match(source, /\/api\/checkout\/session-status\?session_id=/);
  assert.match(source, /CART_STORAGE_KEY/);
  assert.match(source, /removeItem\(CART_STORAGE_KEY\)/);
  assert.match(source, /Array\.isArray\(order\?\.lines\)/);
});
