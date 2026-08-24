import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeAliExpressJewelryProduct } from '../jewelry-normalizer.mjs';

test('keeps uncertain AliExpress jewelry imports in review status', () => {
  const draft = normalizeAliExpressJewelryProduct({
    title: 'Gold Earrings',
    sku: 'AE-TEST',
    category: 'earrings',
    images: [{ url: '/images/products-contact.png', width: 1400, height: 1400 }],
    variants: [{ sku: 'AE-TEST-GD', price: 12, optionValues: {} }]
  });

  assert.equal(draft.status, 'needs_review');
});
