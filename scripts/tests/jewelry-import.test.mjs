import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  normalizeAliExpressJewelryProduct,
  validateJewelryDraft,
  PUBLIC_POLICY_LINKS,
  stripSourceFieldsForPublicProduct
} from '../aliexpress/jewelry-normalizer.mjs';

test('normalizer keeps only real shopper options and strips source links from public product', () => {
  const draft = normalizeAliExpressJewelryProduct({
    sourceUrl: 'https://www.aliexpress.us/item/100500-source.html',
    title: 'Gold Pearl Drop Huggie Earrings Fashion Hypoallergenic Real Diamond Made in USA',
    sku: 'AE-PEARL-HUGGIE',
    category: 'earrings',
    images: [
      { url: '/images/products/pearl-huggies.jpg', width: 1400, height: 1400 },
      { url: '/images/products/pearl-huggies-size-chart.jpg', width: 900, height: 900, hasMeasurementOverlay: true },
      { url: '/images/products/pearl-huggies-watermark.jpg', width: 900, height: 900, hasWatermark: true }
    ],
    options: [
      { name: 'Metal tone', values: ['Gold', 'Silver'] },
      { name: 'Animal', values: ['Rabbit'] },
      { name: 'Internal source batch', values: ['A17'] }
    ],
    variants: [
      { sku: 'AE-PEARL-HUGGIE-GD', optionValues: { 'Metal tone': 'Gold' }, price: 52 },
      { sku: 'AE-PEARL-HUGGIE-SV', optionValues: { 'Metal tone': 'Silver' }, price: 52 }
    ],
    specifications: {
      material: '14k gold-plated stainless steel, cultured freshwater pearl',
      stone: 'cubic zirconia',
      closure: 'Huggie hoop'
    }
  });

  assert.deepEqual(draft.options.map((option) => option.name), ['Metal tone']);
  assert.equal(draft.claims.includes('hypoallergenic'), false);
  assert.equal(draft.claims.includes('real diamond'), false);
  assert.equal(draft.claims.includes('Made in USA'), false);
  assert.equal(draft.galleryImages.length, 1);

  const publicProduct = stripSourceFieldsForPublicProduct(draft);
  assert.equal('sourceUrl' in publicProduct, false);
  assert.equal(publicProduct.variants.every((variant) => !('sourceUrl' in variant)), true);
});

test('validator blocks non-increasing pack prices and unsafe jewelry claims', () => {
  const draft = normalizeAliExpressJewelryProduct({
    title: 'Layering Ring Set Solid Gold Hypoallergenic',
    sku: 'AE-RING-STACK',
    category: 'rings',
    images: [{ url: '/images/products/ring-stack.jpg', width: 1400, height: 1400 }],
    options: [{ name: 'Pack size', values: ['1 piece', '3 pieces'] }],
    variants: [
      { sku: 'AE-RING-1', optionValues: { 'Pack size': '1 piece' }, price: 38 },
      { sku: 'AE-RING-3', optionValues: { 'Pack size': '3 pieces' }, price: 34 }
    ],
    specifications: {
      material: 'gold-plated stainless steel',
      stone: 'cubic zirconia'
    }
  });

  const warnings = validateJewelryDraft(draft);

  assert.ok(warnings.includes('price_not_increasing_for_pack_size'));
  assert.ok(warnings.includes('blocked_claim_hypoallergenic'));
  assert.ok(warnings.includes('blocked_claim_solid_gold'));
});

test('public policy link set covers strict storefront trust requirements', () => {
  assert.deepEqual(
    PUBLIC_POLICY_LINKS.map((link) => link.slug),
    [
      'shipping',
      'returns',
      'privacy',
      'terms',
      'accessibility',
      'prop-65',
      'do-not-sell-share',
      'material-disclosures',
      'care-guide'
    ]
  );
});
