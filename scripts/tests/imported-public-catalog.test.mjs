import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const categories = ['Earrings', 'Necklaces', 'Rings', 'Bracelets', 'Pearls'];

test('imported storefront products exist for public catalog expansion', () => {
  assert.equal(existsSync('data/storefront/imported-products.json'), true);

  const imported = JSON.parse(readFileSync('data/storefront/imported-products.json', 'utf8'));
  assert.equal(imported.length >= 125, true);

  for (const category of categories) {
    assert.equal(imported.filter((product) => product.category === category).length >= 25, true);
  }
});

test('imported public products do not expose source audit fields', () => {
  const imported = JSON.parse(readFileSync('data/storefront/imported-products.json', 'utf8'));
  const serialized = JSON.stringify(imported);

  for (const forbidden of ['sourceUrl', 'sourceDomain', 'licenseStatus', 'permissionStatus', 'source.example']) {
    assert.equal(serialized.includes(forbidden), false);
  }
});

test('imported public products have unique product slugs', () => {
  const imported = JSON.parse(readFileSync('data/storefront/imported-products.json', 'utf8'));
  const slugs = imported.map((product) => product.slug);

  assert.equal(new Set(slugs).size, slugs.length);
});

test('catalog merges imported products into the public products export', () => {
  const catalogSource = readFileSync('src/lib/catalog.ts', 'utf8');

  assert.match(catalogSource, /importedProducts/);
  assert.match(catalogSource, /seedProducts/);
  assert.match(catalogSource, /PREMIUM_PRICE_LIFT_USD = 35/);
  assert.match(catalogSource, /seedProducts\.map\(applyPremiumPricing\)/);
  assert.match(catalogSource, /importedProductsJson as Product\[\]\)\.map\(applyPremiumPricing\)/);
});
