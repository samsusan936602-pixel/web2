import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(path) {
  return readFileSync(path, 'utf8');
}

function assertNoForbiddenSeoFields(source) {
  for (const pattern of [
    /aggregateRating/,
    /\breview\b/i,
    /sourceUrl/,
    /sourceDomain/,
    /paymentIntent/,
    /orderId/,
    /localhost/
  ]) {
    assert.doesNotMatch(source, pattern);
  }
}

test('static SEO route files and helper exist', () => {
  for (const file of ['src/lib/seo.ts', 'src/app/sitemap.ts', 'src/app/robots.ts']) {
    assert.equal(existsSync(file), true, `${file} should exist`);
  }
});

test('PDP route wires metadata, Product JSON-LD, and Breadcrumb JSON-LD', () => {
  const source = read('src/app/products/[slug]/page.tsx');

  assert.match(source, /generateMetadata/);
  assert.match(source, /buildProductMetadata/);
  assert.match(source, /buildProductJsonLd/);
  assert.match(source, /buildBreadcrumbJsonLd/);
  assert.match(source, /application\/ld\+json/);
});

test('SEO helper keeps public metadata clean and configurable', () => {
  const source = read('src/lib/seo.ts');

  assert.match(source, /NEXT_PUBLIC_SITE_URL/);
  assert.match(source, /SITE_URL/);
  assert.match(source, /absoluteUrl/);
  assert.match(source, /productUrl/);
  assert.match(source, /buildProductMetadata/);
  assert.match(source, /buildProductJsonLd/);
  assert.match(source, /buildBreadcrumbJsonLd/);
  assertNoForbiddenSeoFields(source);
});

test('sitemap includes public product and policy URLs but excludes preview commerce routes', () => {
  const source = read('src/app/sitemap.ts');

  assert.match(source, /revalidate\s*=\s*false|dynamic\s*=\s*['"]force-static['"]/);
  assert.match(source, /products\.map/);
  assert.match(source, /policies\.map/);
  assert.match(source, /productUrl/);
  assert.match(source, /policyUrl/);

  for (const forbidden of ['/login', '/register', '/checkout', '/account', '/api/']) {
    assert.doesNotMatch(source, new RegExp(forbidden.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('robots blocks backend-required preview routes and points at sitemap', () => {
  const source = read('src/app/robots.ts');

  assert.match(source, /revalidate\s*=\s*false|dynamic\s*=\s*['"]force-static['"]/);
  for (const expected of ['/login', '/register', '/checkout', '/account', '/api/']) {
    assert.match(source, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
  assert.match(source, /sitemap/);
  assert.match(source, /absoluteUrl\(['"]\/sitemap\.xml['"]\)/);
});
