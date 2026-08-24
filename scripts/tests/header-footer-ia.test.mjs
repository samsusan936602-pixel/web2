import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const storefrontSource = readFileSync('src/components/StorefrontClient.tsx', 'utf8');
const catalogSource = readFileSync('src/lib/catalog.ts', 'utf8');
const categorySource = readFileSync('src/lib/categories.ts', 'utf8');
const globalsSource = readFileSync('src/app/globals.css', 'utf8');

const categoryLabels = ['Earrings', 'Necklaces', 'Rings', 'Bracelets', 'Pearls', 'Best Sellers'];

function escapePattern(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

test('header primary nav is category-first and links to category landing pages', () => {
  assert.match(storefrontSource, /primary-nav/);
  assert.match(storefrontSource, /categoryLandings\.map\(\(category\)/);
  assert.match(storefrontSource, /href=\{categoryPath\(category\.slug\)\}/);
  assert.match(storefrontSource, /setMenuOpen\(false\)/);
  assert.match(storefrontSource, /aria-label=\{`Shop \$\{category\.label\}`\}/);

  for (const label of categoryLabels) {
    assert.match(categorySource, new RegExp(escapePattern(label)));
  }
  assert.match(storefrontSource, /selectedTab === category\.label/);

  assert.doesNotMatch(storefrontSource, /<a href="#collections">Collections<\/a>/);
  assert.doesNotMatch(storefrontSource, /<a href="#materials">Materials<\/a>/);
  assert.doesNotMatch(storefrontSource, /<a href="\/policies\/care-guide">Care<\/a>/);
  assert.doesNotMatch(storefrontSource, /<a href="#reviews">Reviews<\/a>/);
});

test('footer has mature commerce information architecture', () => {
  for (const heading of ['Shop', 'Support', 'Learn / Materials', 'Legal / Compliance']) {
    assert.match(storefrontSource, new RegExp(`<h3>${escapePattern(heading)}</h3>`));
  }

  assert.match(storefrontSource, /categoryLandings\.map/);
  assert.match(storefrontSource, /categoryPath\(category\.slug\)/);
  for (const label of categoryLabels) assert.match(categorySource, new RegExp(escapePattern(label)));

  for (const policyTitle of [
    'Shipping Policy',
    'Returns & Exchanges',
    'Customer Care',
    'Material Disclosures',
    'Care Guide',
    'Size & Fit',
    'About KAYVORA',
    'Privacy Policy',
    'Terms of Service',
    'Accessibility Statement',
    'California Proposition 65 Notice',
    'Do Not Sell/Share My Personal Information'
  ]) {
    assert.match(storefrontSource, new RegExp(escapePattern(policyTitle)));
  }

  assert.doesNotMatch(storefrontSource, /Account Preview/);
  assert.doesNotMatch(storefrontSource, /Checkout Preview/);
});

test('footer payment methods use local logo images without claiming live payments', () => {
  assert.match(storefrontSource, /Payment Methods/);
  assert.match(storefrontSource, /CreditCard/);
  assert.match(storefrontSource, /checkout services go live/i);
  assert.match(storefrontSource, /paymentMethods = \[/);
  assert.match(storefrontSource, /src: '\/images\/payment-methods\/visa\.svg'/);
  assert.match(storefrontSource, /src: '\/images\/payment-methods\/mastercard\.svg'/);
  assert.match(storefrontSource, /src: '\/images\/payment-methods\/amex\.svg'/);
  assert.match(storefrontSource, /src: '\/images\/payment-methods\/paypal\.svg'/);
  assert.match(storefrontSource, /src: '\/images\/payment-methods\/apple-pay\.svg'/);
  assert.match(storefrontSource, /<img/);
  assert.match(storefrontSource, /alt=\{method\.label\}/);

  for (const method of ['Visa', 'Mastercard', 'Amex', 'PayPal', 'Apple Pay']) {
    assert.match(storefrontSource, new RegExp(escapePattern(method)));
  }

  assert.doesNotMatch(storefrontSource, /const paymentMethods = \['Visa'/);
  assert.doesNotMatch(storefrontSource, /<span key=\{method\}>\{method\}<\/span>/);

  for (const forbidden of [/payments are live/i, /now accepting/i, /payment successful/i, /secure checkout is live/i]) {
    assert.doesNotMatch(storefrontSource, forbidden);
  }
});

test('footer copyright uses the incorporated all-rights-reserved format', () => {
  assert.match(storefrontSource, /&copy; 2026 KAYVORA\. All rights reserved\./);
  assert.doesNotMatch(storefrontSource, /Copyright 2026 KAYVORA/);
});

test('storefront footer exposes the approved KAYVORA DBA contact details', () => {
  assert.match(storefrontSource, /Contact Customer Care/);
  assert.match(storefrontSource, /\/api\/contact/);
  assert.match(storefrontSource, /Contact Form/);
  assert.match(storefrontSource, /href: '\/#contact'/);
  assert.match(storefrontSource, /<address className="footer-contact"/);
  assert.match(storefrontSource, /mailto:support@orscmakeyon\.com/);
  assert.match(storefrontSource, /support@orscmakeyon\.com/);
  assert.match(storefrontSource, /tel:\+18602135468/);
  assert.match(storefrontSource, /860-213-5468/);
  assert.match(storefrontSource, /1800 Wazee St STE 301/);
  assert.match(storefrontSource, /Denver, Colorado 80202/);
  assert.match(storefrontSource, /KAYVORA DBA/);
  assert.match(globalsSource, /\.footer-contact\s*\{/);
  assert.doesNotMatch(storefrontSource, /PUBLIC_SUPPORT_EMAIL/);
  assert.doesNotMatch(storefrontSource, /hotmail\.com/i);
});

test('contact panel and solid header share the celadon brand background', () => {
  assert.match(globalsSource, /--celadon-rgb:\s*223,\s*233,\s*223;/);
  assert.match(globalsSource, /--celadon:\s*rgb\(var\(--celadon-rgb\)\);/);
  assert.match(globalsSource, /\.site-header\.solid\s*\{[\s\S]*background:\s*rgba\(var\(--celadon-rgb\),\s*0\.94\);/);
  assert.match(globalsSource, /\.contact-panel\s*\{[\s\S]*background:\s*var\(--celadon\);/);
  assert.doesNotMatch(globalsSource, /\.contact-panel\s*\{[\s\S]*background:\s*#f8f5ef;/);
});

test('policies are expanded without unsupported claims or fake commerce states', () => {
  for (const slug of [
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
  ]) {
    assert.match(catalogSource, new RegExp(`slug: '${escapePattern(slug)}'`));
  }

  for (const forbidden of [
    /hypoallergenic/i,
    /solid gold/i,
    /real diamond/i,
    /Made in USA/i,
    /aggregateRating/,
    /payment successful/i,
    /order confirmed/i,
    /signed in/i,
    /delivered/i,
    /sourceUrl/,
    /sourceDomain/,
    /\baudit\b/i
  ]) {
    assert.doesNotMatch(catalogSource, forbidden);
  }
});
