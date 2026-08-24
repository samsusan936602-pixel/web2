import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import { createCommerceApi } from '../../server/commerce/api.mjs';
import { createMemoryOrderRepository } from '../../server/commerce/order-repository.mjs';

const catalog = [
  {
    id: 'pearl-drop',
    title: 'Pearl Drop Earrings',
    currency: 'USD',
    image: '/images/pearl.jpg',
    inventoryStatus: 'in_stock',
    variants: [
      {
        id: 'pearl-gold',
        sku: 'PEARL-GOLD',
        price: 75,
        selectedOptions: { Material: 'Pearl' }
      }
    ]
  }
];

const quoteBody = {
  email: 'mira@example.com',
  shippingAddress: {
    firstName: 'Mira',
    lastName: 'Stone',
    address: '100 Pearl Street',
    city: 'New York',
    region: 'NY',
    postalCode: '10005',
    country: 'US'
  },
  lines: [
    {
      productId: 'pearl-drop',
      variantId: 'pearl-gold',
      quantity: 1,
      unitPrice: 0.01
    }
  ]
};

function buildApi(overrides = {}) {
  const repository = overrides.repository || createMemoryOrderRepository();
  let paymentCalls = 0;
  const api = createCommerceApi({
    catalog,
    repository,
    now: () => new Date('2026-07-23T08:00:00.000Z'),
    randomUUID: (() => {
      let counter = 0;
      return () => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`;
    })(),
    calculateTax: async () => ({ taxCents: 618 }),
    chargePayment: async () => {
      paymentCalls += 1;
      return {
        status: 'paid',
        responseCode: '1',
        transactionId: 'anet-123',
        authCode: 'ABC123',
        accountType: 'Visa',
        accountLast4: '1111',
        message: 'Payment approved.'
      };
    },
    config: {
      environment: 'sandbox',
      apiLoginId: 'public-login',
      clientKey: 'public-client-key',
      signatureKey: '22'.repeat(64)
    },
    ...overrides
  });
  return { api, repository, paymentCalls: () => paymentCalls };
}

test('checkout API creates a server-priced quote and exposes only public fields', async () => {
  const { api } = buildApi();
  const response = await api.handle({
    method: 'POST',
    pathname: '/api/checkout/quote',
    body: quoteBody,
    ip: '203.0.113.10'
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.ok, true);
  assert.equal(response.body.order.subtotalCents, 7500);
  assert.equal(response.body.order.shippingCents, 0);
  assert.equal(response.body.order.taxCents, 618);
  assert.equal(response.body.order.totalCents, 8118);
  assert.equal(response.body.order.status, 'quote_created');
  assert.match(response.body.order.publicToken, /^[0-9a-f-]{36}$/);

  const serialized = JSON.stringify(response.body);
  for (const forbidden of ['transactionKey', 'signatureKey', '0.01', 'opaqueData']) {
    assert.equal(serialized.includes(forbidden), false);
  }
});

test('checkout API charges an accepted nonce once for repeated idempotent requests', async () => {
  const { api, paymentCalls } = buildApi();
  const quote = await api.handle({
    method: 'POST',
    pathname: '/api/checkout/quote',
    body: quoteBody,
    ip: '203.0.113.10'
  });
  const paymentRequest = {
    method: 'POST',
    pathname: '/api/checkout/pay',
    body: {
      publicToken: quote.body.order.publicToken,
      idempotencyKey: 'payment-attempt-1',
      opaqueData: {
        dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT',
        dataValue: 'opaque-nonce'
      }
    },
    ip: '203.0.113.10'
  };

  const first = await api.handle(paymentRequest);
  const repeated = await api.handle(paymentRequest);

  assert.equal(first.status, 200);
  assert.equal(first.body.order.status, 'paid');
  assert.equal(first.body.order.payment.accountLast4, '1111');
  assert.deepEqual(repeated.body, first.body);
  assert.equal(paymentCalls(), 1);
  assert.equal(JSON.stringify(first.body).includes('opaque-nonce'), false);
});

test('checkout config exposes only public AcceptUI configuration', async () => {
  const { api } = buildApi();
  const response = await api.handle({
    method: 'GET',
    pathname: '/api/checkout/config'
  });
  assert.deepEqual(response.body, {
    ok: true,
    provider: 'authorizenet',
    enabled: true,
    environment: 'sandbox',
    publishableKey: '',
    apiLoginId: 'public-login',
    clientKey: 'public-client-key',
    acceptUiScript: 'https://jstest.authorize.net/v3/AcceptUI.js'
  });
});

test('checkout config stays disabled until server-side gateway credentials are ready', async () => {
  const { api } = buildApi({
    config: {
      environment: 'sandbox',
      apiLoginId: 'public-login',
      clientKey: 'public-client-key',
      signatureKey: '22'.repeat(64),
      serverConfigured: false
    }
  });
  const response = await api.handle({
    method: 'GET',
    pathname: '/api/checkout/config'
  });

  assert.equal(response.body.enabled, false);
  assert.equal(response.body.publishableKey, '');
  assert.equal(response.body.apiLoginId, '');
  assert.equal(response.body.clientKey, '');
});

test('checkout kill switch disables config and rejects quote and payment requests', async () => {
  const { api, paymentCalls } = buildApi({
    config: {
      environment: 'production',
      apiLoginId: 'public-login',
      clientKey: 'public-client-key',
      signatureKey: '22'.repeat(64),
      serverConfigured: true,
      checkoutEnabled: false
    }
  });

  const config = await api.handle({
    method: 'GET',
    pathname: '/api/checkout/config'
  });
  const quote = await api.handle({
    method: 'POST',
    pathname: '/api/checkout/quote',
    body: quoteBody,
    ip: '203.0.113.10'
  });
  const payment = await api.handle({
    method: 'POST',
    pathname: '/api/checkout/pay',
    body: {
      publicToken: '00000000-0000-4000-8000-000000000001',
      idempotencyKey: 'blocked-payment',
      opaqueData: {
        dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT',
        dataValue: 'opaque-nonce'
      }
    },
    ip: '203.0.113.10'
  });

  assert.equal(config.body.enabled, false);
  assert.equal(config.body.publishableKey, '');
  assert.equal(config.body.apiLoginId, '');
  assert.equal(config.body.clientKey, '');
  assert.equal(quote.status, 503);
  assert.equal(quote.body.code, 'checkout_unavailable');
  assert.equal(payment.status, 503);
  assert.equal(payment.body.code, 'checkout_unavailable');
  assert.equal(paymentCalls(), 0);
});

test('Stripe checkout config exposes only the publishable key', async () => {
  const { api } = buildApi({
    stripeCheckout: {
      enabled: true,
      publishableKey: 'pk_test_public'
    },
    config: {
      provider: 'stripe',
      checkoutEnabled: true,
      stripeMode: 'test',
      stripeAutomaticTaxEnabled: true
    }
  });
  const response = await api.handle({
    method: 'GET',
    pathname: '/api/checkout/config'
  });

  assert.equal(response.body.provider, 'stripe');
  assert.equal(response.body.enabled, true);
  assert.equal(response.body.publishableKey, 'pk_test_public');
  assert.equal(response.body.apiLoginId, '');
  assert.equal(response.body.clientKey, '');
  assert.equal(JSON.stringify(response.body).includes('sk_test'), false);
});

test('Stripe checkout session uses server catalog pricing and US shipping rules', async () => {
  let captured;
  const stripeCheckout = {
    enabled: true,
    publishableKey: 'pk_test_public',
    async createSession(input) {
      captured = input;
      return {
        session: {
          id: 'cs_test_session123',
          client_secret: 'cs_test_secret_123'
        },
        cart: {
          currency: 'USD',
          lines: [{
            productId: 'pearl-drop',
            variantId: 'pearl-gold',
            sku: 'PEARL-GOLD',
            title: 'Pearl Drop Earrings',
            quantity: 1,
            unitPriceCents: 7500,
            lineTotalCents: 7500,
            selectedOptions: { Material: 'Pearl' }
          }],
          subtotalCents: 7500,
          shippingCents: 0
        }
      };
    }
  };
  const { api } = buildApi({
    stripeCheckout,
    config: {
      provider: 'stripe',
      checkoutEnabled: true,
      stripeMode: 'test',
      stripeAutomaticTaxEnabled: true
    }
  });
  const response = await api.handle({
    method: 'POST',
    pathname: '/api/checkout/session',
    body: {
      lines: [{
        productId: 'pearl-drop',
        variantId: 'pearl-gold',
        quantity: 1,
        unitPrice: 1
      }]
    },
    ip: '203.0.113.10'
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.provider, 'stripe');
  assert.equal(response.body.clientSecret, 'cs_test_secret_123');
  assert.equal(response.body.order.subtotalCents, 7500);
  assert.equal(response.body.order.shippingCents, 0);
  assert.equal(response.body.order.taxStatus, 'stripe_automatic_tax');
  assert.equal(captured.catalog, catalog);
  assert.equal(JSON.stringify(response.body).includes('unitPrice":1'), false);
});

test('Stripe session status syncs paid orders and sends notification once', async () => {
  let notifications = 0;
  const stripeCheckout = {
    enabled: true,
    publishableKey: 'pk_test_public',
    paymentIntentId: () => 'pi_test_123',
    async createSession() {
      return {
        session: {
          id: 'cs_test_session123',
          client_secret: 'cs_test_secret_123'
        },
        cart: {
          currency: 'USD',
          lines: [{
            productId: 'pearl-drop',
            variantId: 'pearl-gold',
            sku: 'PEARL-GOLD',
            title: 'Pearl Drop Earrings',
            quantity: 1,
            unitPriceCents: 7500,
            lineTotalCents: 7500,
            selectedOptions: { Material: 'Pearl' }
          }],
          subtotalCents: 7500,
          shippingCents: 0
        }
      };
    },
    async retrieveSession() {
      return {
        session: {
          id: 'cs_test_session123',
          status: 'complete',
          payment_status: 'paid',
          amount_subtotal: 7500,
          amount_total: 8118,
          total_details: { amount_tax: 618 },
          shipping_cost: { amount_total: 0 },
          automatic_tax: { enabled: true },
          payment_intent: { id: 'pi_test_123' },
          customer_details: { email: 'buyer@example.com' },
          metadata: {
            public_token: '00000000-0000-4000-8000-000000000001',
            order_number: 'KV-20260723-000001'
          }
        },
        lineItems: [{
          description: 'Pearl Drop Earrings',
          quantity: 1,
          amount_total: 7500
        }]
      };
    }
  };
  const { api } = buildApi({
    stripeCheckout,
    sendStripeOrderNotification: async () => {
      notifications += 1;
    },
    config: {
      provider: 'stripe',
      checkoutEnabled: true,
      stripeMode: 'test',
      stripeAutomaticTaxEnabled: true
    }
  });
  await api.handle({
    method: 'POST',
    pathname: '/api/checkout/session',
    body: { lines: quoteBody.lines },
    ip: '203.0.113.10'
  });

  const statusRequest = {
    method: 'GET',
    pathname: '/api/checkout/session-status',
    searchParams: new URLSearchParams('session_id=cs_test_session123')
  };
  const first = await api.handle(statusRequest);
  const second = await api.handle(statusRequest);

  assert.equal(first.status, 200);
  assert.equal(first.body.order.status, 'paid');
  assert.equal(first.body.order.taxCents, 618);
  assert.equal(first.body.order.customer.email, 'buyer@example.com');
  assert.equal(second.body.order.status, 'paid');
  assert.equal(notifications, 1);
});

test('webhook rejects bad signatures and idempotently applies refund state', async () => {
  const { api } = buildApi();
  const quote = await api.handle({
    method: 'POST',
    pathname: '/api/checkout/quote',
    body: quoteBody,
    ip: '203.0.113.10'
  });
  await api.handle({
    method: 'POST',
    pathname: '/api/checkout/pay',
    body: {
      publicToken: quote.body.order.publicToken,
      idempotencyKey: 'payment-attempt-1',
      opaqueData: {
        dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT',
        dataValue: 'opaque-nonce'
      }
    },
    ip: '203.0.113.10'
  });

  const rawBody = Buffer.from(JSON.stringify({
    notificationId: 'notification-1',
    eventType: 'net.authorize.payment.refund.created',
    payload: { id: 'anet-123' }
  }));

  const rejected = await api.handle({
    method: 'POST',
    pathname: '/api/webhooks/authorize-net',
    rawBody,
    headers: { 'x-anet-signature': 'sha512=bad' }
  });
  assert.equal(rejected.status, 401);

  const digest = createHmac('sha512', '22'.repeat(64))
    .update(rawBody)
    .digest('hex');
  const accepted = await api.handle({
    method: 'POST',
    pathname: '/api/webhooks/authorize-net',
    rawBody,
    headers: { 'x-anet-signature': `sha512=${digest}` }
  });
  const replayed = await api.handle({
    method: 'POST',
    pathname: '/api/webhooks/authorize-net',
    rawBody,
    headers: { 'x-anet-signature': `sha512=${digest}` }
  });
  const order = await api.handle({
    method: 'GET',
    pathname: `/api/orders/${quote.body.order.publicToken}`
  });

  assert.equal(accepted.status, 200);
  assert.equal(replayed.status, 200);
  assert.equal(order.body.order.status, 'refunded');
});
