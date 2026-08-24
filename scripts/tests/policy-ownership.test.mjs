import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const catalogSource = readFileSync('src/lib/catalog.ts', 'utf8');
const policyPageSource = readFileSync('src/app/policies/[slug]/page.tsx', 'utf8');

function policyBlock(slug) {
  const start = catalogSource.indexOf(`slug: '${slug}'`);
  assert.notEqual(start, -1, `Missing policy slug ${slug}`);
  const next = catalogSource.indexOf('\n  {\n    slug:', start + 1);
  return catalogSource.slice(start, next === -1 ? catalogSource.indexOf('\n];', start) : next);
}

test('policy pages assign ownership and authorization to KAYVORA', () => {
  const terms = policyBlock('terms');
  const about = policyBlock('about');

  assert.match(policyPageSource, /Ownership & Authorization/);
  assert.match(policyPageSource, /All KAYVORA policies are issued and maintained by KAYVORA/);
  assert.match(policyPageSource, /owned by or authorized for use by KAYVORA/);

  assert.match(terms, /KAYVORA owns or is authorized to use/i);
  assert.match(terms, /All policy text and customer-facing policy materials are issued by KAYVORA/i);
  assert.match(about, /KAYVORA is the company/i);
});
