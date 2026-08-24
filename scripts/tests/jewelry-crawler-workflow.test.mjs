import assert from 'node:assert/strict';
import { test } from 'node:test';
import { discoverAllowlistedProducts } from '../jewelry-crawler/discover-products.mjs';
import { normalizeRawProducts } from '../jewelry-crawler/normalize-products.mjs';
import { splitReviewProducts } from '../jewelry-crawler/review-products.mjs';

test('discovery only queues manual URLs from allowlisted source domains', () => {
  const discovery = discoverAllowlistedProducts({
    allowlistDomains: ['source.example'],
    urls: [
      'https://source.example/products/pearl-hoops',
      'https://competitor.example/products/copyright-photo'
    ],
    defaultCategory: 'Earrings',
    rateLimitMs: 1500
  });

  assert.equal(discovery.queued.length, 1);
  assert.equal(discovery.queued[0].sourceUrl, 'https://source.example/products/pearl-hoops');
  assert.equal(discovery.queued[0].category, 'Earrings');
  assert.equal(discovery.queued[0].rateLimitMs, 1500);
  assert.equal(discovery.rejected[0].reason, 'domain_not_allowlisted');
});

test('raw normalization separates rejected products from human review candidates', () => {
  const normalized = normalizeRawProducts([
    {
      sourceUrl: 'https://source.example/products/pearl-hoops',
      sourceDomain: 'source.example',
      licenseStatus: 'partner_authorized',
      permissionStatus: 'approved',
      title: 'Pearl Hoop Earrings',
      category: 'Earrings',
      sku: 'MS-ER-900-00',
      images: [
        { url: '/images/import/pearl-hoop-1.jpg', width: 1400, height: 1400 },
        { url: '/images/import/pearl-hoop-2.jpg', width: 1400, height: 1400 }
      ],
      options: [{ name: 'Metal tone', values: ['Gold'] }],
      variants: [{ sku: 'MS-ER-900-01', price: 42, optionValues: { 'Metal tone': 'Gold' } }]
    },
    {
      sourceUrl: 'https://source.example/products/charm',
      sourceDomain: 'source.example',
      title: 'Charm',
      category: 'Charms',
      sku: 'MS-XX-902-00',
      images: [{ url: '/images/import/charm.jpg', width: 1400, height: 1400 }],
      variants: [{ sku: 'MS-XX-902-00-GD', price: 20, optionValues: {} }]
    }
  ]);

  assert.equal(normalized.reviewProducts.length, 1);
  assert.equal(normalized.rejectedProducts.length, 1);
  assert.deepEqual(normalized.rejectedProducts[0].rejectionReasons, [
    'category_not_in_current_catalog',
    'insufficient_clean_images'
  ]);
});

test('review splitter imports only manually approved current-category products', () => {
  const { approved, rejected, needsReview } = splitReviewProducts([
    { sku: 'MS-ER-910-01', status: 'approved', category: 'Earrings', gallery: [{}, {}], options: [{}], variants: [{}] },
    { sku: 'MS-ER-911-01', status: 'needs_review', category: 'Earrings', gallery: [{}, {}], options: [{}], variants: [{}] },
    { sku: 'MS-XX-912-01', status: 'approved', category: 'Charms', gallery: [{}, {}], options: [{}], variants: [{}] }
  ]);

  assert.deepEqual(approved.map((product) => product.sku), ['MS-ER-910-01']);
  assert.deepEqual(needsReview.map((product) => product.sku), ['MS-ER-911-01']);
  assert.deepEqual(rejected.map((product) => product.sku), ['MS-XX-912-01']);
});
