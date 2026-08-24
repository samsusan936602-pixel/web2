import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createTaxJarClient,
  isTaxJarEnabled
} from '../../server/commerce/taxjar.mjs';

test('TaxJar can be explicitly disabled for private gateway integration', () => {
  assert.equal(isTaxJarEnabled({ environment: 'disabled', apiToken: '' }), false);
  assert.equal(isTaxJarEnabled({ environment: 'sandbox', apiToken: '' }), false);
  assert.equal(isTaxJarEnabled({ environment: 'sandbox', apiToken: 'tax-token' }), true);
  assert.equal(isTaxJarEnabled({ environment: 'production', apiToken: 'tax-token' }), true);
});

test('TaxJar client sends authoritative cents as dollar amounts', async () => {
  const calls = [];
  const calculateTax = createTaxJarClient({
    apiToken: 'tax-token',
    environment: 'sandbox',
    origin: {
      country: 'US',
      zip: '94105',
      state: 'CA',
      city: 'San Francisco',
      street: '1 Market Street'
    },
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return {
        ok: true,
        json: async () => ({ tax: { amount_to_collect: 6.18 } })
      };
    }
  });

  const result = await calculateTax({
    address: {
      country: 'US',
      postalCode: '10005',
      region: 'NY',
      city: 'New York',
      address: '100 Pearl Street'
    },
    subtotalCents: 7500,
    shippingCents: 0,
    lines: [
      {
        productId: 'pearl',
        sku: 'PEARL',
        quantity: 1,
        unitPriceCents: 7500
      }
    ]
  });

  assert.equal(calls[0].url, 'https://api.sandbox.taxjar.com/v2/taxes');
  assert.equal(calls[0].options.headers.authorization, 'Bearer tax-token');
  const request = JSON.parse(calls[0].options.body);
  assert.equal(request.amount, 75);
  assert.equal(request.shipping, 0);
  assert.equal(request.line_items[0].unit_price, 75);
  assert.equal(result.taxCents, 618);
});
