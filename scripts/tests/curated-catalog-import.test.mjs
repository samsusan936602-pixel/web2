import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const categories = ['Earrings', 'Necklaces', 'Rings', 'Bracelets', 'Pearls'];
const legacyVendorWord = ['sup', 'plier'].join('');
const oldBrandToken = ['j', 'goodin'].join('');

test('imported public catalog uses neutral image paths without legacy source copy', () => {
  const imported = JSON.parse(readFileSync('data/storefront/imported-products.json', 'utf8'));
  const serialized = JSON.stringify(imported);

  assert.equal(imported.length >= 125, true);
  assert.equal(imported.every((product) => product[`${legacyVendorWord}Name`] === undefined), true);
  assert.equal(imported.every((product) => product.image.startsWith('/images/catalog/curated/')), true);
  assert.equal(imported.every((product) => product.gallery.every((image) => image.src.startsWith('/images/catalog/curated/'))), true);
  assert.equal(imported.every((product) => product.gallery.every((image) => image.backgroundSize === 'contain')), true);

  for (const forbidden of [new RegExp(`j\\s*goodin`, 'i'), new RegExp(oldBrandToken, 'i'), new RegExp(`\\b${legacyVendorWord}\\b`, 'i'), /\bMAP\b/i, /\bsourced from\b/i, /\bselected for KAYVORA\b/i]) {
    assert.doesNotMatch(serialized, forbidden);
  }
  assert.equal(imported.every((product) => product.variants.every((variant) => /^MS-[A-Z]{2}-\d{3}-\d{2}$/.test(variant.sku))), true);
});

test('curated import script routes public copy through the shared sanitizer', () => {
  const source = readFileSync('scripts/jewelry-crawler/import-curated-products.mjs', 'utf8');

  assert.match(source, /buildPublicProductCopy/);
  assert.match(source, /PUBLIC_SHIPPING_NOTE/);
  assert.match(source, /PUBLIC_RETURN_NOTE/);
  assert.doesNotMatch(source, new RegExp(`New ${legacyVendorWord} edit`));
  assert.doesNotMatch(source, new RegExp(`${legacyVendorWord} fulfillment details should be confirmed before live checkout`, 'i'));
});

test('curated import preserves at least 25 products per current category', () => {
  const imported = JSON.parse(readFileSync('data/storefront/imported-products.json', 'utf8'));

  for (const category of categories) {
    assert.equal(imported.filter((product) => product.category === category).length >= 25, true);
  }
});

test('curated audit data is neutral and separate from public catalog', () => {
  assert.equal(existsSync('data/import/catalog-source-audit.json'), true);

  const audit = JSON.parse(readFileSync('data/import/catalog-source-audit.json', 'utf8'));
  const publicCatalogText = readFileSync('data/storefront/imported-products.json', 'utf8');

  assert.equal(audit.length >= 125, true);
  assert.equal(audit.every((record) => record.referenceKey && record.sourceProductId), true);
  assert.equal(audit.every((record) => !('sourceUrl' in record)), true);
  assert.equal(publicCatalogText.includes('sourceUrl'), false);
  assert.equal(publicCatalogText.includes(oldBrandToken), false);
});
