import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  CURRENT_PRODUCT_CATEGORIES,
  normalizeCategory,
  stripInternalSourceFields
} from '../jewelry-crawler/import-rules.mjs';
import { reviewImagesForImport } from '../jewelry-crawler/image-quality.mjs';
import { normalizeJewelryCandidate } from '../jewelry-crawler/normalize-product.mjs';
import { buildPublicImportProducts } from '../jewelry-crawler/import-reviewed-products.mjs';

test('import categories stay locked to the current public ProductCategory union', () => {
  const typesSource = readFileSync('src/lib/types.ts', 'utf8');
  const productCategoryUnion = typesSource.match(/export type ProductCategory = ([^;]+);/)?.[1] ?? '';
  const categoriesFromType = [...productCategoryUnion.matchAll(/'([^']+)'/g)].map((match) => match[1]);

  assert.deepEqual(CURRENT_PRODUCT_CATEGORIES, categoriesFromType);
  assert.equal(normalizeCategory('earrings'), 'Earrings');
  assert.equal(normalizeCategory('Necklaces'), 'Necklaces');
  assert.equal(normalizeCategory('Charms'), null);
});

test('normalizer rejects products outside current categories instead of inventing a new category', () => {
  const draft = normalizeJewelryCandidate({
    sourceUrl: 'https://source.example/products/gold-charm',
    sourceDomain: 'source.example',
    licenseStatus: 'partner_authorized',
    permissionStatus: 'approved',
    title: 'Gold Initial Charm',
    category: 'Charms',
    sku: 'MS-XX-901-00',
    images: [
      { url: '/images/import/charm-1.jpg', width: 1400, height: 1400 },
      { url: '/images/import/charm-2.jpg', width: 1400, height: 1400 }
    ],
    options: [{ name: 'Metal tone', values: ['Gold'] }],
    variants: [{ sku: 'MS-XX-901-01', price: 29, optionValues: { 'Metal tone': 'Gold' } }]
  });

  assert.equal(draft.status, 'rejected');
  assert.ok(draft.rejectionReasons.includes('category_not_in_current_catalog'));
  assert.equal(draft.category, null);
});

test('reviewed import keeps internal source audit data out of public products', () => {
  const reviewed = normalizeJewelryCandidate({
    sourceUrl: 'https://source.example/products/pearl-hoops',
    sourceDomain: 'source.example',
    licenseStatus: 'partner_authorized',
    permissionStatus: 'approved',
    title: 'Pearl Hoop Earrings',
    category: 'Earrings',
    sku: 'MS-ER-900-00',
    price: 42,
    images: [
      { url: '/images/import/pearl-hoop-1.jpg', width: 1400, height: 1400 },
      { url: '/images/import/pearl-hoop-2.jpg', width: 1400, height: 1400 },
      { url: '/images/import/pearl-hoop-3.jpg', width: 1400, height: 1400 }
    ],
    options: [{ name: 'Metal tone', values: ['Gold', 'Silver'] }],
    variants: [
      { sku: 'MS-ER-900-01', price: 42, optionValues: { 'Metal tone': 'Gold' } },
      { sku: 'MS-ER-900-02', price: 42, optionValues: { 'Metal tone': 'Silver' } }
    ],
    material: 'Gold-plated stainless steel, cultured freshwater pearls',
    care: 'Wipe dry after wear and store separately.'
  });

  assert.equal(reviewed.status, 'needs_review');
  assert.equal(reviewed.sourceUrl, 'https://source.example/products/pearl-hoops');

  const [publicProduct] = buildPublicImportProducts([{ ...reviewed, status: 'approved' }]);

  assert.equal(publicProduct.category, 'Earrings');
  assert.equal('sourceUrl' in publicProduct, false);
  assert.equal('sourceDomain' in publicProduct, false);
  assert.equal('licenseStatus' in publicProduct, false);
  assert.equal('permissionStatus' in publicProduct, false);
  assert.equal(JSON.stringify(publicProduct).includes('source.example'), false);
  assert.deepEqual(stripInternalSourceFields(reviewed).gallery.map((image) => image.src), [
    '/images/import/pearl-hoop-1.jpg',
    '/images/import/pearl-hoop-2.jpg',
    '/images/import/pearl-hoop-3.jpg'
  ]);
});

test('image quality review requires multiple clean non-duplicate product images', () => {
  const review = reviewImagesForImport([
    { url: '/images/import/ring-watermark.jpg', width: 1600, height: 1600, alt: 'platform watermark' },
    { url: '/images/import/ring-size-chart.jpg', width: 1600, height: 1600, alt: 'ring size chart' },
    { url: '/images/import/ring-clean.jpg', width: 1600, height: 1600, contentHash: 'clean-1' },
    { url: '/images/import/ring-clean-copy.jpg', width: 1600, height: 1600, contentHash: 'clean-1' }
  ]);

  assert.equal(review.accepted.length, 1);
  assert.equal(review.passesMinimum, false);
  assert.ok(review.rejected.some((item) => item.reason === 'watermark_or_platform_logo'));
  assert.ok(review.rejected.some((item) => item.reason === 'measurement_or_size_chart'));
  assert.ok(review.rejected.some((item) => item.reason === 'duplicate_image'));
});
