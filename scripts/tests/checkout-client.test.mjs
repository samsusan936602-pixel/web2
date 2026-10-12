import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('checkout retains guest cart review while payment is unavailable', () => {
  const source = readFileSync('src/components/CheckoutClient.tsx', 'utf8');

  for (const expected of [
    'CART_STORAGE_KEY',
    'Your cart is empty.',
    'Payment checkout is temporarily unavailable.',
    'Your cart remains saved while secure payment is configured.',
    'Standard US shipping'
  ]) {
    assert.match(source, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  for (const forbidden of [
    '@stripe/',
    'Stripe',
    'EmbeddedCheckout',
    'loadStripe',
    '/api/checkout/',
    'AcceptUI',
    'opaqueData',
    'cardNumber',
    'cc-number',
    'cc-csc',
    'firstName',
    'lastName',
    'postalCode',
    'street-address'
  ]) {
    assert.equal(source.includes(forbidden), false, `${forbidden} must not be exposed by disabled KAYVORA checkout`);
  }
});

test('checkout success page does not query or describe a payment session', () => {
  const page = readFileSync('src/app/checkout/success/page.tsx', 'utf8');
  const status = readFileSync('src/components/CheckoutSimulationStatusClient.tsx', 'utf8');

  assert.match(status, /Payment is not available/);
  assert.match(status, /Return to checkout/);
  for (const source of [page, status]) {
    assert.doesNotMatch(source, /api\/checkout\/session-status/);
    assert.doesNotMatch(source, /session_id/);
    assert.doesNotMatch(source, /Stripe/);
  }
});
