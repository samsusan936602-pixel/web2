import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const pageSource = readFileSync('src/app/policies/[slug]/page.tsx', 'utf8');
const cssSource = readFileSync('src/app/globals.css', 'utf8');

test('policy page renders an editorial help-center layout', () => {
  for (const expected of [
    'policy-hero',
    'policy-hero-grid',
    'policy-summary-card',
    'policy-meta',
    'policy-layout',
    'policy-index',
    'policy-section-count',
    'policy-callout',
    'policy-sections',
    'policy-support-note',
    'related-policies'
  ]) {
    assert.match(pageSource, new RegExp(expected));
    assert.match(cssSource, new RegExp(`\\.${expected}`));
  }

  assert.match(pageSource, /section\.items/);
  assert.match(pageSource, /policy\.relatedSlugs/);
  assert.match(pageSource, /policies\.filter/);
  assert.match(pageSource, /aria-label="Policy section index"/);
  assert.match(pageSource, /Need help reviewing this policy/);
  assert.doesNotMatch(pageSource, /live chat is active/i);
});

test('policy CSS includes mobile-safe layout rules', () => {
  assert.match(cssSource, /@media \(max-width: 980px\)/);
  assert.match(cssSource, /grid-template-columns: 1fr/);
  assert.match(cssSource, /overflow-wrap: anywhere/);
  assert.match(cssSource, /max-width: 100%/);
  assert.match(cssSource, /word-break: normal/);
  assert.match(cssSource, /scroll-margin-top/);
});
