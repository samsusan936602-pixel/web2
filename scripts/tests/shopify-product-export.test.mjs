import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  SHOPIFY_HEADERS,
  buildShopifyRows,
  validateShopifyRows
} from '../export-shopify-products.mjs';

const catalog = JSON.parse(readFileSync('data/storefront/imported-products.json', 'utf8'));

test('builds an active Shopify row for every public curated product', () => {
  const rows = buildShopifyRows(catalog);

  assert.equal(rows.length, 125);
  assert.deepEqual(Object.keys(rows[0]), SHOPIFY_HEADERS);
  assert.equal(new Set(rows.map((row) => row.Handle)).size, 125);
  assert.equal(new Set(rows.map((row) => row['Variant SKU'])).size, 125);
  assert.equal(rows.every((row) => row.Status === 'active' && row.Published === 'TRUE'), true);
  assert.equal(rows.every((row) => row['Image Src'].startsWith('https://orscmakeyon.com/images/catalog/curated/')), true);
  assert.equal(rows.every((row) => row['Option1 Name'] === 'Title' && row['Option1 Value'] === 'Default Title'), true);
  assert.equal(rows.every((row) => row.Collection === row.Type), true);
  assert.equal(existsSync('public/images/catalog/curated/piece-001.jpg'), true);
  assert.doesNotThrow(() => validateShopifyRows(rows));
});
