import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildAuthoritativeCart } from '../../server/commerce/pricing.mjs';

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
        price: 74,
        selectedOptions: { Material: 'Pearl' }
      }
    ]
  }
];

test('Stripe checkout integration uses embedded Checkout Sessions with tax and US-only shipping', () => {
  const source = readFileSync('server/commerce/stripe-checkout.mjs', 'utf8');

  for (const expected of [
    "mode: 'payment'",
    "ui_mode: uiMode",
    "payment_method_types: ['card']",
    'adaptive_pricing',
    'enabled: false',
    "allowed_countries: ['US']",
    'automatic_tax',
    "tax_behavior: 'exclusive'",
    'shipping_options',
    "customer_creation: 'always'",
    "return_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`"
  ]) {
    assert.match(source, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  for (const forbidden of ['cardNumber', 'cvc', 'raw_card', 'sourceUrl']) {
    assert.equal(source.includes(forbidden), false);
  }
});

test('Stripe checkout cart totals come from the server catalog', () => {
  const cart = buildAuthoritativeCart({
    catalog,
    cartLines: [{
      productId: 'pearl-drop',
      variantId: 'pearl-gold',
      quantity: 1,
      unitPrice: 1
    }]
  });

  assert.equal(cart.currency, 'USD');
  assert.equal(cart.subtotalCents, 7400);
  assert.equal(cart.shippingCents, 695);
  assert.equal(cart.lines[0].unitPriceCents, 7400);
});
