import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import { createCommerceApi } from '../../server/commerce/api.mjs';
import { createMemoryOrderRepository } from '../../server/commerce/order-repository.mjs';

const catalog = [{
  id: 'pearl-drop',
  title: 'Pearl Drop Earrings',
  currency: 'USD',
  image: '/images/pearl.jpg',
  inventoryStatus: 'in_stock',
  variants: [{ id: 'pearl-gold', sku: 'PEARL-GOLD', price: 75, selectedOptions: { Material: 'Pearl' } }]
}];

const quoteBody = {
  email: 'mira@example.com',
  shippingAddress: {
    firstName: 'Mira', lastName: 'Stone', address: '100 Pearl Street', city: 'New York',
    region: 'NY', postalCode: '10005', country: 'US'
  },
  lines: [{ productId: 'pearl-drop', variantId: 'pearl-gold', quantity: 1, unitPrice: 0.01 }]
};

function buildApi(overrides = {}) {
  const repository = overrides.repository || createMemoryOrderRepository();
  let paymentCalls = 0;
  const api = createCommerceApi({
    catalog,
    repository,
    now: () => new Date('2026-09-02T08:00:00.000Z'),
    randomUUID: (() => {
      let counter = 0;
      return () => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`;
    })(),
    calculateTax: async () => ({ taxCents: 618 }),
    chargePayment: async () => {
      paymentCalls += 1;
      return {
        status: 'paid', responseCode: '1', transactionId: 'anet-123', authCode: 'ABC123',
        accountType: 'Visa', accountLast4: '1111', message: 'Payment approved.'
      };
    },
    config: {
      environment: 'sandbox', apiLoginId: 'public-login', clientKey: 'public-client-key', signatureKey: '22'.repeat(64)
    },
    ...overrides
  });
  return { api, repository, paymentCalls: () => paymentCalls };
}

test('payment config contains only future gateway public settings', async () => {
  const { api } = buildApi();
  const response = await api.handle({ method: 'GET', pathname: '/api/checkout/config' });

  assert.equal(response.status, 200);
  assert.equal(response.body.provider, 'authorizenet');
  assert.equal(response.body.publishableKey, '');
  assert.equal(JSON.stringify(response.body).includes('stripe'), false);
  assert.equal(JSON.stringify(response.body).includes('transactionKey'), false);
});

test('checkout quote uses authoritative catalog price', async () => {
  const { api } = buildApi();
  const response = await api.handle({ method: 'POST', pathname: '/api/checkout/quote', body: quoteBody, ip: '203.0.113.10' });

  assert.equal(response.status, 201);
  assert.equal(response.body.order.subtotalCents, 7500);
  assert.equal(response.body.order.shippingCents, 0);
  assert.equal(response.body.order.taxCents, 618);
  assert.equal(JSON.stringify(response.body).includes('0.01'), false);
});

test('future gateway payment remains idempotent for repeated requests', async () => {
  const { api, paymentCalls } = buildApi();
  const quote = await api.handle({ method: 'POST', pathname: '/api/checkout/quote', body: quoteBody, ip: '203.0.113.10' });
  const request = {
    method: 'POST', pathname: '/api/checkout/pay', ip: '203.0.113.10',
    body: {
      publicToken: quote.body.order.publicToken,
      idempotencyKey: 'payment-attempt-1',
      opaqueData: { dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT', dataValue: 'opaque-nonce' }
    }
  };
  const first = await api.handle(request);
  const second = await api.handle(request);

  assert.equal(first.status, 200);
  assert.deepEqual(second.body, first.body);
  assert.equal(paymentCalls(), 1);
  assert.equal(JSON.stringify(first.body).includes('opaque-nonce'), false);
});

test('checkout kill switch rejects future payment requests', async () => {
  const { api, paymentCalls } = buildApi({ config: { checkoutEnabled: false } });
  const quote = await api.handle({ method: 'POST', pathname: '/api/checkout/quote', body: quoteBody, ip: '203.0.113.10' });
  const payment = await api.handle({ method: 'POST', pathname: '/api/checkout/pay', body: {}, ip: '203.0.113.10' });

  assert.equal(quote.status, 503);
  assert.equal(payment.status, 503);
  assert.equal(paymentCalls(), 0);
});

test('future gateway webhook rejects bad signatures and applies a refund once', async () => {
  const { api } = buildApi();
  const quote = await api.handle({ method: 'POST', pathname: '/api/checkout/quote', body: quoteBody, ip: '203.0.113.10' });
  await api.handle({
    method: 'POST', pathname: '/api/checkout/pay', ip: '203.0.113.10',
    body: {
      publicToken: quote.body.order.publicToken,
      idempotencyKey: 'payment-attempt-1',
      opaqueData: { dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT', dataValue: 'opaque-nonce' }
    }
  });
  const rawBody = Buffer.from(JSON.stringify({
    notificationId: 'notification-1', eventType: 'net.authorize.payment.refund.created', payload: { id: 'anet-123' }
  }));
  const rejected = await api.handle({ method: 'POST', pathname: '/api/webhooks/authorize-net', rawBody, headers: { 'x-anet-signature': 'sha512=bad' } });
  const signature = createHmac('sha512', '22'.repeat(64)).update(rawBody).digest('hex');
  const accepted = await api.handle({ method: 'POST', pathname: '/api/webhooks/authorize-net', rawBody, headers: { 'x-anet-signature': `sha512=${signature}` } });
  const order = await api.handle({ method: 'GET', pathname: `/api/orders/${quote.body.order.publicToken}` });

  assert.equal(rejected.status, 401);
  assert.equal(accepted.status, 200);
  assert.equal(order.body.order.status, 'refunded');
});
