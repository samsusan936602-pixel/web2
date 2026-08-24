import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const candidates = JSON.parse(readFileSync('data/import/source-candidates.json', 'utf8'));

test('source candidates are integration-ready and not competitor scrape targets', () => {
  assert.ok(candidates.length >= 8);

  for (const source of candidates) {
    assert.ok(source.name);
    assert.match(source.sourceUrl, /^https:\/\//);
    assert.ok(['api', 'csv_feed', 'xml_feed', 'shopify_app', 'source_marketplace'].includes(source.preferredAccessMode));
    assert.ok(source.allowedUse.includes('partner_cooperation'));
    assert.equal(source.forbiddenUse.includes('direct_competitor_scrape'), true);
    assert.equal(source.status, 'source_candidate');
  }
});

test('source candidates preserve the 25-per-category storefront target', () => {
  const categories = ['Earrings', 'Necklaces', 'Rings', 'Bracelets', 'Pearls'];

  for (const source of candidates) {
    for (const category of categories) {
      assert.equal(source.categoryTargets[category], 25);
    }
  }
});
