import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const catalogSource = readFileSync('src/lib/catalog.ts', 'utf8');

const policySlugs = [
  'shipping',
  'returns',
  'privacy',
  'terms',
  'accessibility',
  'prop-65',
  'do-not-sell-share',
  'material-disclosures',
  'care-guide',
  'customer-care',
  'account',
  'checkout',
  'size-fit',
  'about'
];

function policyBlock(slug) {
  const start = catalogSource.indexOf(`slug: '${slug}'`);
  assert.notEqual(start, -1, `Missing policy slug ${slug}`);
  const next = catalogSource.indexOf('\n  {\n    slug:', start + 1);
  return catalogSource.slice(start, next === -1 ? catalogSource.indexOf('\n];', start) : next);
}

const requiredPolicyConcepts = {
  shipping: [/shipping date/i, /delay/i, /cancel/i, /refund/i, /30 days/i, /reasonable basis/i],
  returns: [/condition/i, /proof of purchase/i, /hygiene/i, /refund/i, /exchange/i],
  privacy: [/access/i, /deletion/i, /correction/i, /opt-out/i, /service providers/i],
  terms: [/site use/i, /orders/i, /payments/i, /product information/i, /intellectual property/i, /liability/i],
  accessibility: [/keyboard/i, /screen reader/i, /reduced-motion/i, /feedback/i],
  'prop-65': [/California/i, /warning/i, /materials/i, /before purchase/i, /where required/i],
  'do-not-sell-share': [/sale/i, /sharing/i, /sensitive/i, /authorized agent/i, /verify/i],
  'material-disclosures': [/plated/i, /cubic zirconia/i, /pearls/i, /sensitivity/i],
  'care-guide': [/moisture/i, /storage/i, /cleaning/i, /pearls/i],
  'customer-care': [/product questions/i, /policy help/i, /support/i, /response scope/i],
  account: [/authentication/i, /saved addresses/i, /order history/i, /privacy/i],
  checkout: [/payment/i, /tax/i, /shipping/i, /order confirmation/i],
  'size-fit': [/necklaces/i, /rings/i, /bracelets/i, /measurements/i],
  about: [/materials/i, /responsible copy/i, /customer experience/i, /independent store/i]
};

test('all footer policies have mature DTC policy structure and depth', () => {
  for (const slug of policySlugs) {
    const block = policyBlock(slug);
    const sectionCount = (block.match(/heading:/g) || []).length;
    const itemListCount = (block.match(/items:/g) || []).length;

    assert.match(block, /summary:/, `${slug} needs a customer-facing summary`);
    assert.match(block, /callout:/, `${slug} needs a policy callout`);
    assert.match(block, /meta:/, `${slug} needs policy meta chips`);
    assert.match(block, /relatedSlugs:/, `${slug} needs related policy links`);
    assert.ok(sectionCount >= 5, `${slug} needs at least 5 policy sections`);
    assert.ok(itemListCount >= 1, `${slug} needs at least one scannable item list`);
    assert.ok(block.length >= 1250, `${slug} needs deeper customer-facing copy`);

    for (const concept of requiredPolicyConcepts[slug]) {
      assert.match(block, concept, `${slug} is missing required concept ${concept}`);
    }
  }
});

test('policy copy stays conservative and avoids fake commerce states', () => {
  for (const forbidden of [
    /hypoallergenic/i,
    /solid gold/i,
    /real diamond/i,
    /Made in USA/i,
    /guaranteed delivery/i,
    /payment successful/i,
    /order confirmed/i,
    /fake review/i,
    /fake inventory/i,
    /review(?:ed)? with counsel/i,
    /legal guarantee/i,
    /live chat is active/i,
    /payment collection is live/i,
    /sourceUrl/,
    /sourceDomain/,
    /\baudit\b/i
  ]) {
    assert.doesNotMatch(catalogSource, forbidden);
  }

  assert.match(catalogSource, /payments are processed by third-party payment providers/i);
  assert.match(catalogSource, /where required by law/i);
});


test('returns policy uses a 7-day eligible return window', () => {
  const returns = policyBlock('returns');

  assert.match(returns, /7-day eligible window/i);
  assert.match(returns, /within 7 days after delivery/i);
  assert.doesNotMatch(returns, /30-day eligible window/i);
  assert.doesNotMatch(returns, /within 30 days after receipt/i);
});

test('shipping policy uses the stated-date or 30-day legal baseline', () => {
  const shipping = policyBlock('shipping');

  assert.match(shipping, /If no shipping date is stated, orders should ship within 30 days/i);
  assert.match(shipping, /reasonable basis/i);
});
