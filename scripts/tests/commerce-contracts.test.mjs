import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  COMMERCE_ACTION_STATUS,
  COMMERCE_ENDPOINTS,
  buildAuthContract,
  buildCheckoutDraft,
  buildCheckoutSubmissionContract
} from '../../src/lib/commerce-contracts.mjs';

test('public commerce endpoints omit retired payment paths', () => {
  const serialized = JSON.stringify(COMMERCE_ENDPOINTS);
  assert.equal(serialized.includes('/api/checkout/'), false);
  assert.equal(serialized.includes('/api/orders/'), false);
  assert.equal(serialized.includes('/api/webhooks/'), false);
});

test('auth contracts remain explicit backend-required placeholders', () => {
  const login = buildAuthContract('login', { email: 'Style@Example.com' });
  assert.equal(login.status, COMMERCE_ACTION_STATUS);
  assert.equal(login.endpoint, '/api/auth/login');
  assert.deepEqual(login.payload, { email: 'style@example.com', passwordRequired: true, source: 'login_page' });
});

test('checkout contracts preserve cart data without exposing a payment endpoint', () => {
  const draft = buildCheckoutDraft([{
    productId: 'pdp-1', variantId: 'variant-1', sku: 'SKU-1', title: 'Pearl Drop Huggies',
    quantity: 2, unitPrice: 18, currency: 'USD', image: '/image.jpg', selectedOptions: { Material: 'Pearl' },
    sourceUrl: 'https://source.example/internal'
  }]);
  const payment = buildCheckoutSubmissionContract();

  assert.equal(draft.endpoint, '');
  assert.equal(draft.canSubmit, false);
  assert.equal(draft.subtotal, 36);
  assert.equal(JSON.stringify(draft).includes('source.example'), false);
  assert.equal(payment.endpoint, '');
  assert.equal(payment.canSubmit, false);
});
