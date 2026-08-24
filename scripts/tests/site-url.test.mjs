import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('SEO fallback uses the live storefront origin', () => {
  const source = readFileSync('src/lib/seo.ts', 'utf8');

  assert.match(source, /const FALLBACK_SITE_URL = ['"]https:\/\/orscmakeyon\.com['"]/);
  assert.doesNotMatch(source, /mirasol\.example/);
});
