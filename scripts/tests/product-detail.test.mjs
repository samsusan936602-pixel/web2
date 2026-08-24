import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

test('product detail page is wired as a high-conversion PDP', () => {
  const pageSource = readFileSync('src/app/products/[slug]/page.tsx', 'utf8');

  assert.equal(existsSync('src/components/ProductDetailClient.tsx'), true);
  assert.match(pageSource, /ProductDetailClient/);
  assert.match(pageSource, /application\/ld\+json/);
  assert.match(pageSource, /buildProductMetadata/);
  assert.match(pageSource, /buildProductJsonLd/);
  assert.match(pageSource, /buildBreadcrumbJsonLd/);
  assert.doesNotMatch(pageSource, /aggregateRating/);
  assert.doesNotMatch(pageSource, /\breview\b/i);
});

test('product detail client contains PDP purchase and trust modules', () => {
  const clientSource = readFileSync('src/components/ProductDetailClient.tsx', 'utf8');

  for (const expected of [
    'CART_STORAGE_KEY',
    'buildCartLine',
    'mergeCartLine',
    'localStorage.getItem',
    'localStorage.setItem',
    'pdp-gallery',
    'pdp-main-grid',
    'variant-selector',
    'quantity-selector',
    'sticky-add-to-cart',
    'Shipping & returns',
    'Material disclosure',
    'Care instructions',
    'complete-the-look',
    'review-summary'
  ]) {
    assert.match(clientSource, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  assert.doesNotMatch(clientSource, /reserved in cart preview/);
});

test('PDP sticky gallery is scoped away from complete-the-look recommendations', () => {
  const clientSource = readFileSync('src/components/ProductDetailClient.tsx', 'utf8');
  const cssSource = readFileSync('src/app/globals.css', 'utf8');

  assert.match(clientSource, /<div className="pdp-main-grid">[\s\S]*<div className="pdp-gallery"/);
  assert.match(clientSource, /<\/div>\s*<section className="complete-the-look"/);
  assert.match(cssSource, /\.pdp-shell\s*\{[\s\S]*display:\s*grid/);
  assert.match(cssSource, /\.pdp-main-grid\s*\{[\s\S]*grid-template-columns:\s*minmax\(0,\s*1\.05fr\) minmax\(380px,\s*0\.78fr\)/);
});

test('catalog products provide PDP-ready gallery and promise fields', () => {
  const typesSource = readFileSync('src/lib/types.ts', 'utf8');
  const catalogSource = readFileSync('src/lib/catalog.ts', 'utf8');

  for (const field of [
    'description',
    'gallery',
    'badges',
    'shippingNote',
    'returnNote',
    'inventoryStatus',
    'sourceReviewStatus',
    'materialNotes',
    'dimensions',
    'closureType',
    'stoneType',
    'platingType',
    'packageIncludes',
    'seoTitle',
    'seoDescription'
  ]) {
    assert.match(typesSource, new RegExp(`${field}\\??:`));
  }

  for (const field of ['description', 'gallery', 'badges', 'shippingNote', 'returnNote']) {
    assert.match(catalogSource, new RegExp(`${field}:`));
  }

  assert.match(catalogSource, /returned within 7 days with original packaging/);
  assert.doesNotMatch(catalogSource, /returned within 30 days with original packaging/);
});

test('product detail trust copy uses the 7-day eligible return window', () => {
  const clientSource = readFileSync('src/components/ProductDetailClient.tsx', 'utf8');

  assert.match(clientSource, /7-day eligible returns/);
  assert.doesNotMatch(clientSource, /30-day eligible returns/);
});

test('product listing and PDP CSS keep copy concise and aligned', () => {
  const cssSource = readFileSync('src/app/globals.css', 'utf8');

  assert.match(cssSource, /\.product-card\s*\{[\s\S]*grid-template-rows:\s*auto minmax\(132px, 148px\) 26px 44px/);
  assert.match(cssSource, /\.product-meta h3\s*\{[\s\S]*-webkit-line-clamp:\s*3/);
  assert.match(cssSource, /\.product-meta p\s*\{[\s\S]*-webkit-line-clamp:\s*2/);
  assert.match(cssSource, /\.category-product-card\s*\{[\s\S]*grid-template-rows:\s*auto minmax\(72px, auto\) minmax\(40px, 42px\) 22px/);
  assert.match(cssSource, /\.category-product-card h2\s*\{[\s\S]*-webkit-line-clamp:\s*3/);
  assert.match(cssSource, /\.category-product-card p\s*\{[\s\S]*-webkit-line-clamp:\s*2/);
  assert.match(cssSource, /\.pdp-description\s*\{[\s\S]*max-width:\s*560px[\s\S]*-webkit-line-clamp:\s*3/);
});

test('complete the look section prevents recommendation images from covering copy', () => {
  const cssSource = readFileSync('src/app/globals.css', 'utf8');

  assert.match(cssSource, /\.complete-the-look\s*\{[\s\S]*display:\s*grid[\s\S]*grid-template-columns:\s*minmax\(260px,\s*0\.8fr\) minmax\(0,\s*540px\)/);
  assert.match(cssSource, /\.complete-the-look\s*>\s*div:first-child\s*\{[\s\S]*min-width:\s*0/);
  assert.match(cssSource, /\.pdp-recommendations\s*\{[\s\S]*max-width:\s*100%[\s\S]*justify-self:\s*end/);
  assert.match(cssSource, /@media \(max-width:\s*1120px\)\s*\{[\s\S]*\.complete-the-look\s*\{[\s\S]*grid-template-columns:\s*1fr/);
});
