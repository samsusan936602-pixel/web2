import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  MAX_ORDER_LINE_ITEMS,
  MAX_VARIANT_QUANTITY,
  buildAuthoritativeQuote
} from '../../server/commerce/pricing.mjs';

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
        price: 37.5,
        selectedOptions: { Material: 'Pearl' }
      }
    ]
  },
  {
    id: 'held-for-review',
    title: 'Held Piece',
    currency: 'USD',
    image: '/images/held.jpg',
    inventoryStatus: 'review_pending',
    variants: [
      {
        id: 'held-default',
        sku: 'HELD-1',
        price: 80,
        selectedOptions: {}
      }
    ]
  }
];

const address = {
  firstName: 'Mira',
  lastName: 'Stone',
  address: '100 Pearl Street',
  city: 'New York',
  region: 'NY',
  postalCode: '10005',
  country: 'US'
};

test('authoritative quote ignores client prices and applies the free-shipping threshold', async () => {
  const quote = await buildAuthoritativeQuote({
    cartLines: [
      {
        productId: 'pearl-drop',
        variantId: 'pearl-gold',
        quantity: 2,
        unitPrice: 0.01,
        title: 'Tampered title'
      }
    ],
    address,
    catalog,
    calculateTax: async () => ({ taxCents: 618 })
  });

  assert.equal(quote.subtotalCents, 7500);
  assert.equal(quote.shippingCents, 0);
  assert.equal(quote.taxCents, 618);
  assert.equal(quote.totalCents, 8118);
  assert.equal(quote.taxStatus, 'calculated');
  assert.equal(quote.lines[0].title, 'Pearl Drop Earrings');
  assert.equal(quote.lines[0].unitPriceCents, 3750);
  assert.equal(JSON.stringify(quote).includes('Tampered title'), false);
});

test('authoritative quote charges 6.95 shipping below 75 dollars', async () => {
  const quote = await buildAuthoritativeQuote({
    cartLines: [{ productId: 'pearl-drop', variantId: 'pearl-gold', quantity: 1 }],
    address,
    catalog,
    calculateTax: async () => ({ taxCents: 0 })
  });

  assert.equal(quote.subtotalCents, 3750);
  assert.equal(quote.shippingCents, 695);
  assert.equal(quote.totalCents, 4445);
});

test('authoritative quote enforces quantity and inventory rules', async () => {
  assert.equal(MAX_VARIANT_QUANTITY, 9);

  await assert.rejects(
    buildAuthoritativeQuote({
      cartLines: [{ productId: 'pearl-drop', variantId: 'pearl-gold', quantity: 10 }],
      address,
      catalog
    }),
    /quantity/i
  );

  await assert.rejects(
    buildAuthoritativeQuote({
      cartLines: [{ productId: 'held-for-review', variantId: 'held-default', quantity: 1 }],
      address,
      catalog
    }),
    /unavailable/i
  );
});

test('authoritative quote limits the merged cart to Authorize.Net line-item capacity', async () => {
  assert.equal(MAX_ORDER_LINE_ITEMS, 30);
  const largeCatalog = Array.from({ length: 31 }, (_, index) => ({
    id: `product-${index}`,
    title: `Product ${index}`,
    image: '/images/pearl.jpg',
    inventoryStatus: 'in_stock',
    variants: [{
      id: `variant-${index}`,
      sku: `SKU-${index}`,
      price: 10,
      selectedOptions: {}
    }]
  }));

  await assert.rejects(
    buildAuthoritativeQuote({
      cartLines: largeCatalog.map((product, index) => ({
        productId: product.id,
        variantId: `variant-${index}`,
        quantity: 1
      })),
      address,
      catalog: largeCatalog
    }),
    /30/
  );
});

test('TaxJar failure records zero-tax fallback without hiding the failure', async () => {
  const quote = await buildAuthoritativeQuote({
    cartLines: [{ productId: 'pearl-drop', variantId: 'pearl-gold', quantity: 1 }],
    address,
    catalog,
    calculateTax: async () => {
      throw new Error('TaxJar timeout');
    }
  });

  assert.equal(quote.taxCents, 0);
  assert.equal(quote.taxStatus, 'calculation_failed');
  assert.equal(quote.totalCents, 4445);
  assert.equal(JSON.stringify(quote).includes('TaxJar timeout'), false);
});
