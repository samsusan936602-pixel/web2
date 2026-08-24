import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  buildCartMutationPayload,
  buildNewsletterPayload,
  buildWishlistPayload,
  filterProducts,
  mergeCartLine,
  normalizeCartQuantity,
  parseFilterState,
  searchProducts,
  serializeFilterState,
  validateNewsletterPayload
} from '../../src/lib/storefront-commerce.mjs';
import { getPublicProducts } from '../storefront-contract.mjs';

const products = getPublicProducts();

test('searchProducts searches title, material, category, and tags', () => {
  assert.ok(searchProducts(products, 'pearl').some((product) => product.title.toLowerCase().includes('pearl') || product.material.toLowerCase().includes('pearl')));
  assert.ok(searchProducts(products, 'earrings').every((product) => product.category === 'Earrings' || product.title.toLowerCase().includes('earring')));
  assert.ok(searchProducts(products, 'everyday').some((product) => product.tags.includes('everyday')));
});

test('searchProducts returns an empty result for unmatched queries', () => {
  assert.deepEqual(searchProducts(products, 'zzzz-no-kayvora-match'), []);
});

test('parseFilterState rejects unknown categories and preserves category lock', () => {
  const state = parseFilterState(new URLSearchParams('category=anklets&material=pearls&sort=best-sellers'));

  assert.equal(state.category, '');
  assert.equal(state.material, 'pearls');
  assert.equal(state.sort, 'best-sellers');
});

test('filter state serializes deterministically', () => {
  const state = parseFilterState(new URLSearchParams('sort=price-desc&tag=everyday&price=under-60&category=earrings&material=pearls'));

  assert.equal(serializeFilterState(state).toString(), 'category=earrings&material=pearls&price=under-60&tag=everyday&sort=price-desc');
});

test('filterProducts filters and sorts by supported state keys', () => {
  const filtered = filterProducts(products, {
    category: 'earrings',
    material: 'cz',
    price: 'under-60',
    tag: 'everyday',
    sort: 'price-desc'
  });

  assert.ok(filtered.length > 0);
  assert.equal(filtered.every((product) => product.category === 'Earrings'), true);
  assert.equal(filtered.every((product) => product.price < 60), true);
  assert.equal(filtered.every((product) => product.tags.includes('everyday')), true);
  assert.deepEqual(
    filtered.map((product) => product.price),
    filtered.map((product) => product.price).sort((a, b) => b - a)
  );
});

test('commerce payload builders expose backend-ready fields without source audit data', () => {
  const [product] = products;
  const [variant] = product.variants;
  const cartPayload = buildCartMutationPayload(product, variant.id, 3, 'update');
  const wishlistPayload = buildWishlistPayload(product.id, 'save');
  const newsletterPayload = buildNewsletterPayload('Style@Example.com');

  assert.deepEqual(Object.keys(cartPayload).sort(), [
    'action',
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
  assert.deepEqual(wishlistPayload, { productId: product.id, action: 'save' });
  assert.deepEqual(newsletterPayload, { email: 'style@example.com', source: 'footer_newsletter' });
  assert.equal(JSON.stringify({ cartPayload, wishlistPayload, newsletterPayload }).includes('sourceUrl'), false);
  assert.equal(JSON.stringify({ cartPayload, wishlistPayload, newsletterPayload }).includes('sourceDomain'), false);
});

test('mergeCartLine increments matching variants, caps quantity, and keeps public line fields clean', () => {
  const [product, secondProduct] = products;
  const [variant] = product.variants;
  const [secondVariant] = secondProduct.variants;
  const { action: _action, ...line } = buildCartMutationPayload(product, variant.id, 2);
  const { action: _secondAction, ...secondLine } = buildCartMutationPayload(secondProduct, secondVariant.id, 1);

  const incremented = mergeCartLine([line], { ...line, quantity: 3 });
  assert.equal(incremented.length, 1);
  assert.equal(incremented[0].quantity, 5);

  const capped = mergeCartLine([{ ...line, quantity: 8 }], { ...line, quantity: 4 });
  assert.equal(capped[0].quantity, 9);
  assert.equal(normalizeCartQuantity('not-a-number'), 1);

  const appended = mergeCartLine([line], secondLine);
  assert.equal(appended.length, 2);
  assert.equal(appended[1].variantId, secondVariant.id);
  assert.equal(JSON.stringify(appended).includes('sourceUrl'), false);
  assert.equal(JSON.stringify(appended).includes('sourceDomain'), false);
});

test('newsletter contract validates email before accepting local signup requests', () => {
  assert.deepEqual(validateNewsletterPayload({ email: 'bad-email' }), {
    ok: false,
    status: 'error',
    message: 'Enter a valid email address.'
  });
  assert.deepEqual(validateNewsletterPayload({ email: 'Style@Example.com' }), {
    ok: true,
    status: 'success',
    message: 'Signup request accepted. Watch your inbox for KAYVORA updates.',
    payload: { email: 'style@example.com', source: 'footer_newsletter' }
  });
});

test('newsletter API route uses the shared local contract validator', () => {
  const routePath = 'src/app/api/newsletter/route.ts';

  assert.equal(existsSync(routePath), true);
  const source = readFileSync(routePath, 'utf8');
  assert.match(source, /export async function POST/);
  assert.match(source, /validateNewsletterPayload/);
});
