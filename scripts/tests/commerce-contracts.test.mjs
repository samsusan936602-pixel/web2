import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  COMMERCE_ACTION_STATUS,
  COMMERCE_ENDPOINTS,
  buildAuthContract,
  buildCheckoutDraft,
  buildCheckoutSubmissionContract
} from '../../src/lib/commerce-contracts.mjs';

test('commerce contracts publish the live checkout and webhook endpoint map', () => {
  assert.deepEqual(COMMERCE_ENDPOINTS.checkoutConfig, {
    method: 'GET',
    path: '/api/checkout/config'
  });
  assert.deepEqual(COMMERCE_ENDPOINTS.checkoutQuote, {
    method: 'POST',
    path: '/api/checkout/session'
  });
  assert.deepEqual(COMMERCE_ENDPOINTS.checkoutPay, {
    method: 'GET',
    path: '/api/checkout/session-status'
  });
  assert.deepEqual(COMMERCE_ENDPOINTS.order, {
    method: 'GET',
    path: '/api/orders/:publicToken'
  });
  assert.deepEqual(COMMERCE_ENDPOINTS.authorizeNetWebhook, {
    method: 'POST',
    path: '/api/webhooks/authorize-net'
  });
});

test('auth contracts remain explicit backend-required placeholders', () => {
  const login = buildAuthContract('login', { email: 'Style@Example.com' });
  assert.equal(login.status, COMMERCE_ACTION_STATUS);
  assert.equal(login.endpoint, '/api/auth/login');
  assert.deepEqual(login.payload, {
    email: 'style@example.com',
    passwordRequired: true,
    source: 'login_page'
  });
});

test('checkout contracts point at server quote and payment boundaries', () => {
  const draft = buildCheckoutDraft([
    {
      productId: 'pdp-1',
      variantId: 'variant-1',
      sku: 'SKU-1',
      title: 'Pearl Drop Huggies',
      quantity: 2,
      unitPrice: 18,
      currency: 'USD',
      image: '/image.jpg',
      selectedOptions: { Material: 'Pearl' },
      sourceUrl: 'https://source.example/internal'
    }
  ]);
  assert.equal(draft.endpoint, '/api/checkout/session');
  assert.equal(draft.canSubmit, true);
  assert.equal(draft.subtotal, 36);
  assert.equal(JSON.stringify(draft).includes('source.example'), false);

  const payment = buildCheckoutSubmissionContract();
  assert.equal(payment.endpoint, '/api/checkout/session-status');
  assert.equal(payment.canSubmit, true);
});
