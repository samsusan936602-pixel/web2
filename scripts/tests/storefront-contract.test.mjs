import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  buildCartPayload,
  getPublicProducts,
  PREMIUM_PRICE_LIFT_USD,
  PROMOTIONAL_PRICE_OVERRIDES_USD,
  requiredFooterPolicySlugs
} from '../storefront-contract.mjs';

test('public products expose variant-ready commerce data without marketplace source URLs', () => {
  const products = getPublicProducts();

  assert.ok(products.length >= 125);
  assert.equal(products.every((product) => product.variants.length >= 1), true);
  assert.equal(products.every((product) => !('sourceUrl' in product)), true);
  assert.equal(products.every((product) => product.options.every((option) => option.values.length >= 1)), true);
});

test('cart payload uses backend-ready line item fields', () => {
  const [product] = getPublicProducts();
  const [variant] = product.variants;
  const payload = buildCartPayload(product, variant.id, 2);

  assert.deepEqual(Object.keys(payload).sort(), [
    'currency',
    'image',
    'productId',
    'quantity',
    'selectedOptions',
    'sku',
    'title',
    'unitPrice',
    'variantId'
  ]);
  assert.equal(payload.quantity, 2);
  assert.equal(payload.variantId, variant.id);
});

test('public products use premium price lift across product and variant prices', () => {
  const products = getPublicProducts();
  const promotionalProductIds = new Set(Object.keys(PROMOTIONAL_PRICE_OVERRIDES_USD));
  const regularlyPricedProducts = products.filter((product) => !promotionalProductIds.has(product.id));

  assert.equal(PREMIUM_PRICE_LIFT_USD, 35);
  assert.equal(regularlyPricedProducts.every((product) => product.price >= 35), true);
  assert.equal(regularlyPricedProducts.every((product) => product.variants.every((variant) => variant.price >= 35)), true);

  const pearlHuggies = products.find((product) => product.id === 'pearl-drop-huggies');
  assert.equal(pearlHuggies.price, 87);
  assert.equal(pearlHuggies.variants.every((variant) => variant.price === 87), true);

  const aquaOvalEarrings = products.find((product) => product.id === 'kayvora-rhodium-aqua-blue-petite-royal-oval-earrings-024');
  assert.equal(aquaOvalEarrings.price, 6.99);
  assert.equal(aquaOvalEarrings.variants.every((variant) => variant.price === 6.99), true);
});

test('footer price buckets reflect the premium pricing range', () => {
  const commerceSource = readFileSync('src/lib/storefront-commerce.mjs', 'utf8');
  const storefrontSource = readFileSync('src/components/StorefrontClient.tsx', 'utf8');

  for (const bucket of ['under-60', '60-80', '80-plus']) {
    assert.match(commerceSource, new RegExp(bucket));
    assert.match(storefrontSource, new RegExp(bucket));
  }

  for (const oldBucket of ['under-25', '25-50', '50-plus']) {
    assert.doesNotMatch(commerceSource, new RegExp(oldBucket));
    assert.doesNotMatch(storefrontSource, new RegExp(oldBucket));
  }
});

test('footer policies include ecommerce, privacy, accessibility, and jewelry disclosures', () => {
  assert.deepEqual(requiredFooterPolicySlugs(), [
    'shipping',
    'returns',
    'privacy',
    'terms',
    'accessibility',
    'prop-65',
    'do-not-sell-share',
    'material-disclosures',
    'care-guide'
  ]);
});
