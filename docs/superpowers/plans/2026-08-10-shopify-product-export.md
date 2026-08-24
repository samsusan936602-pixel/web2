# Shopify Product Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate a validated, UTF-8 Shopify product CSV for all curated KAYVORA products.

**Architecture:** A standalone Node ESM exporter will read only the public catalog JSON and emit Shopify's recognized product columns. The exporter will expose pure row-building and validation functions for tests, then write the final CSV into `output/shopify/` when invoked through a package script.

**Tech Stack:** Node.js ESM, `node:test`, `node:assert/strict`, project JSON catalog data.

---

### Task 1: Define the Shopify export contract with a failing test

**Files:**
- Create: `scripts/tests/shopify-product-export.test.mjs`
- Create: `scripts/export-shopify-products.mjs`

- [ ] **Step 1: Write the failing test**

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test scripts/tests/shopify-product-export.test.mjs`

Expected: FAIL because `scripts/export-shopify-products.mjs` does not exist.

### Task 2: Implement a privacy-safe Shopify row builder

**Files:**
- Create: `scripts/export-shopify-products.mjs`

- [ ] **Step 1: Implement the minimum public-data-only transformation**

```js
const SITE_ORIGIN = 'https://orscmakeyon.com';
export const SHOPIFY_HEADERS = [
  'Handle', 'Title', 'Body (HTML)', 'Vendor', 'Product Category', 'Type',
  'Tags', 'Published', 'Option1 Name', 'Option1 Value', 'Variant SKU',
  'Variant Inventory Tracker', 'Variant Inventory Policy',
  'Variant Fulfillment Service', 'Variant Price', 'Variant Requires Shipping',
  'Variant Taxable', 'Image Src', 'Image Position', 'Image Alt Text',
  'SEO Title', 'SEO Description', 'Collection', 'Status'
];

export function buildShopifyRows(products) {
  return products.map((product) => ({
    Handle: product.slug,
    Title: product.title,
    'Body (HTML)': buildDescription(product),
    Vendor: 'KAYVORA',
    'Product Category': 'Apparel & Accessories > Jewelry',
    Type: product.category,
    Tags: [...new Set([...product.tags, product.category.toLowerCase()])].join(', '),
    Published: 'TRUE',
    'Option1 Name': 'Title',
    'Option1 Value': 'Default Title',
    'Variant SKU': product.variants[0].sku,
    'Variant Inventory Tracker': '',
    'Variant Inventory Policy': 'deny',
    'Variant Fulfillment Service': 'manual',
    'Variant Price': Number(product.variants[0].price).toFixed(2),
    'Variant Requires Shipping': 'TRUE',
    'Variant Taxable': 'TRUE',
    'Image Src': `${SITE_ORIGIN}${product.image}`,
    'Image Position': '1',
    'Image Alt Text': product.gallery[0].alt,
    'SEO Title': clamp(product.seoTitle || product.title, 70),
    'SEO Description': clamp(product.seoDescription || product.description, 320),
    Collection: product.category,
    Status: 'active'
  }));
}
```

The implementation must HTML-escape source text in `buildDescription`, include only description, material, dimensions, care, shipping, and return data, and never read `data/import/`.

- [ ] **Step 2: Run test to verify it passes**

Run: `node --test scripts/tests/shopify-product-export.test.mjs`

Expected: PASS.

### Task 3: Validate and write the import file

**Files:**
- Modify: `scripts/export-shopify-products.mjs`
- Modify: `package.json`
- Create: `output/shopify/kayvora-products.csv` (generated)

- [ ] **Step 1: Add output validation and CSV serialization**

```js
export function validateShopifyRows(rows) {
  const forbidden = ['sourceUrl', 'sourceDomain', 'marketplace', 'audit', 'note'];
  if (rows.length !== 125) throw new Error(`Expected 125 rows, received ${rows.length}.`);
  for (const row of rows) {
    if (!row.Handle || !row.Title || !row['Variant SKU'] || !row['Image Src']) throw new Error('Missing Shopify import identity data.');
    if (row.Status !== 'active' || row.Published !== 'TRUE') throw new Error(`Product ${row.Handle} is not publishable.`);
    if (!row['Image Src'].startsWith(`${SITE_ORIGIN}/images/catalog/curated/`)) throw new Error(`Invalid public image URL for ${row.Handle}.`);
    if (forbidden.some((field) => JSON.stringify(row).toLowerCase().includes(field))) throw new Error(`Restricted data in ${row.Handle}.`);
  }
}
```

Serialize values using RFC 4180-compatible comma escaping, write UTF-8 with LF newlines to `output/shopify/kayvora-products.csv`, and add:

```json
"shopify:export": "node scripts/export-shopify-products.mjs"
```

- [ ] **Step 2: Generate the file and verify the focused test**

Run: `npm run shopify:export; node --test scripts/tests/shopify-product-export.test.mjs`

Expected: output reports 125 Shopify products exported and the test passes.

### Task 4: Perform import-readiness verification

**Files:**
- Verify: `output/shopify/kayvora-products.csv`
- Verify: `scripts/tests/shopify-product-export.test.mjs`

- [ ] **Step 1: Inspect the CSV header and representative rows**

Run: `Get-Content -Encoding UTF8 output/shopify/kayvora-products.csv -TotalCount 3`

Expected: Shopify headers, then active products with HTTPS image URLs and HTML-escaped descriptions.

- [ ] **Step 2: Run regression checks**

Run: `npm test; npm run typecheck`

Expected: all existing tests pass and TypeScript has no errors.

- [ ] **Step 3: Append a concise post-mortem if export validation exposes a reusable lesson**

Use: `docs/POSTMORTEM_TEMPLATE.md`

Expected: the entry documents the final CSV validation and any discovered export pitfall in UTF-8.
