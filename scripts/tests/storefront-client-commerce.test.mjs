import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = () => readFileSync('src/components/StorefrontClient.tsx', 'utf8');

test('storefront client wires real search and filter surfaces', () => {
  const storefront = source();

  for (const expected of [
    'SearchOverlay',
    'FilterDrawer',
    'searchOpen',
    'filterOpen',
    'searchProducts(',
    'filterProducts(',
    'parseFilterState(',
    'serializeFilterState('
  ]) {
    assert.match(storefront, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('storefront client persists cart, wishlist, and recent search state', () => {
  const storefront = source();

  for (const expected of [
    'CART_STORAGE_KEY',
    'WISHLIST_STORAGE_KEY',
    'RECENT_SEARCHES_STORAGE_KEY',
    'mergeCartLine',
    'localStorage.getItem',
    'localStorage.setItem'
  ]) {
    assert.match(storefront, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('storefront client upgrades cart controls and newsletter states', () => {
  const storefront = source();

  for (const expected of [
    'updateLineQuantity',
    'recommendedProducts',
    'freeShippingProgress',
    "newsletterState, setNewsletterState] = useState<'idle' | 'loading' | 'error' | 'success'>",
    'validateNewsletterPayload',
    "fetch('/api/newsletter'"
  ]) {
    assert.match(storefront, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('hero does not render the suggested stack overlay', () => {
  const storefront = source();
  const styles = readFileSync('src/app/globals.css', 'utf8');

  for (const removed of [
    'stackOpen',
    'stackSeed',
    'stackPreviewLines',
    'addStackToCart',
    'stack-card',
    'Suggested stack',
    'Add stack to cart',
    'View full stack',
    'href="#stack"'
  ]) {
    assert.doesNotMatch(storefront, new RegExp(removed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  assert.match(storefront, /href="#shop"[\s\S]*Shop the edit/);
  assert.doesNotMatch(styles, /\.stack-card\b/);
  assert.doesNotMatch(styles, /\.stack-toggle\b/);
  assert.doesNotMatch(styles, /\.stack-panel\b/);
});

test('filter drawer gives duplicate visible labels unique accessible names', () => {
  const storefront = source();

  for (const expected of [
    'aria-label={`Filter category ${category}`}',
    'aria-label={`Filter material ${material.label}`}',
    'aria-label={`Filter style ${tag}`}'
  ]) {
    assert.match(storefront, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('lookbook motion uses a visibly stronger active frame treatment', () => {
  const storefront = source();
  const styles = readFileSync('src/app/globals.css', 'utf8');

  assert.match(storefront, /}, 2600\)/);
  assert.match(styles, /\.lookbook-item\s*\{[\s\S]*scale\(0\.92\)/);
  assert.match(styles, /\.lookbook-item\.active\s*\{[\s\S]*translateY\(-18px\) scale\(1\.08\)/);
  assert.match(styles, /\.lookbook-item\.active \.visual-frame,[\s\S]*\.lookbook-item:hover \.visual-frame\s*\{[\s\S]*0 32px 70px/);
});
