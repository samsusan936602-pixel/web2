import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  MARKETPLACE_SOURCE_POLICIES,
  PRODUCT_COUNT_TARGETS,
  buildMarketplaceSourcePlan,
  validateMarketplaceSource
} from '../jewelry-crawler/marketplace-source-policy.mjs';
import { CURRENT_PRODUCT_CATEGORIES } from '../jewelry-crawler/import-rules.mjs';

test('sourcing target requires at least 25 products for every current storefront category', () => {
  assert.deepEqual(Object.keys(PRODUCT_COUNT_TARGETS).sort(), [...CURRENT_PRODUCT_CATEGORIES].sort());

  for (const category of CURRENT_PRODUCT_CATEGORIES) {
    assert.equal(PRODUCT_COUNT_TARGETS[category].minimumApprovedProducts, 25);
  }
});

test('marketplace policies include AliExpress, Amazon, and Shopee as controlled sources', () => {
  assert.deepEqual(Object.keys(MARKETPLACE_SOURCE_POLICIES).sort(), ['aliexpress', 'amazon', 'shopee']);
  assert.ok(MARKETPLACE_SOURCE_POLICIES.amazon.allowedAccessModes.includes('creators_api'));
  assert.ok(MARKETPLACE_SOURCE_POLICIES.aliexpress.allowedAccessModes.includes('affiliate_api'));
  assert.ok(MARKETPLACE_SOURCE_POLICIES.shopee.allowedAccessModes.includes('open_platform'));
});

test('marketplace source validation rejects direct page scraping and unknown categories', () => {
  const rejected = validateMarketplaceSource({
    marketplace: 'amazon',
    accessMode: 'direct_page_scrape',
    categoryTargets: { Earrings: 25, Charms: 25 }
  });

  assert.equal(rejected.valid, false);
  assert.ok(rejected.reasons.includes('access_mode_not_allowed'));
  assert.ok(rejected.reasons.includes('category_not_in_current_catalog'));
});

test('source plan accepts authorized marketplace API modes and preserves category targets', () => {
  const plan = buildMarketplaceSourcePlan([
    {
      marketplace: 'aliexpress',
      accessMode: 'affiliate_api',
      categoryTargets: { Earrings: 25, Necklaces: 25, Rings: 25, Bracelets: 25, Pearls: 25 }
    },
    {
      marketplace: 'amazon',
      accessMode: 'creators_api',
      categoryTargets: { Earrings: 25 }
    },
    {
      marketplace: 'shopee',
      accessMode: 'open_platform',
      categoryTargets: { Bracelets: 25 }
    }
  ]);

  assert.equal(plan.accepted.length, 3);
  assert.equal(plan.rejected.length, 0);
  assert.deepEqual(plan.categoryMinimums, PRODUCT_COUNT_TARGETS);
});
