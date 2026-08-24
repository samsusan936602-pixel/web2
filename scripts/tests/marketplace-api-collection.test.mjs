import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildApiCollectionTasks,
  buildMarketplaceResearchSeeds,
  summarizeCollectionReadiness
} from '../jewelry-crawler/marketplace-api-collector.mjs';
import { CURRENT_PRODUCT_CATEGORIES } from '../jewelry-crawler/import-rules.mjs';

test('API collection tasks cover every current category with at least 25 requested products', () => {
  const tasks = buildApiCollectionTasks([
    {
      marketplace: 'aliexpress',
      accessMode: 'affiliate_api',
      categoryTargets: { Earrings: 25, Necklaces: 25, Rings: 25, Bracelets: 25, Pearls: 25 }
    }
  ]);

  assert.equal(tasks.length, CURRENT_PRODUCT_CATEGORIES.length);
  assert.equal(tasks.every((task) => task.requestedCount >= 25), true);
  assert.deepEqual(tasks.map((task) => task.category).sort(), [...CURRENT_PRODUCT_CATEGORIES].sort());
  assert.equal(tasks.every((task) => task.status === 'needs_credentials'), true);
});

test('collection readiness reports missing credential env vars instead of fetching blindly', () => {
  const summary = summarizeCollectionReadiness([
    {
      marketplace: 'amazon',
      accessMode: 'product_advertising_api',
      categoryTargets: { Earrings: 25 }
    }
  ], {});

  assert.equal(summary.ready.length, 0);
  assert.equal(summary.blocked.length, 1);
  assert.deepEqual(summary.blocked[0].missingEnv, ['AMAZON_ACCESS_KEY', 'AMAZON_SECRET_KEY', 'AMAZON_PARTNER_TAG']);
});

test('research seeds match KAYVORA positioning without copying marketplace product text', () => {
  const seeds = buildMarketplaceResearchSeeds();

  assert.equal(seeds.length >= CURRENT_PRODUCT_CATEGORIES.length, true);
  assert.ok(seeds.every((seed) => CURRENT_PRODUCT_CATEGORIES.includes(seed.category)));
  assert.ok(seeds.every((seed) => seed.query.includes('gold plated') || seed.query.includes('pearl') || seed.query.includes('cubic zirconia')));
  assert.ok(seeds.every((seed) => !seed.query.includes('amazon') && !seed.query.includes('shopee')));
});
