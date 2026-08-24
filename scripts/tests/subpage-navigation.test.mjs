import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const componentPath = 'src/components/SubpageHeader.tsx';
const productPageSource = readFileSync('src/app/products/[slug]/page.tsx', 'utf8');
const categoryPageSource = readFileSync('src/app/categories/[slug]/page.tsx', 'utf8');
const policyPageSource = readFileSync('src/app/policies/[slug]/page.tsx', 'utf8');

test('product, category, and policy subpages use the shared storefront navigation', () => {
  assert.equal(existsSync(componentPath), true, 'SubpageHeader should exist for non-home storefront pages');

  for (const source of [productPageSource, categoryPageSource, policyPageSource]) {
    assert.match(source, /SubpageHeader/);
    assert.doesNotMatch(source, /<a href="\/" className="back-link">/);
  }
});

test('subpage navigation returns home and exposes core commerce destinations', () => {
  const componentSource = readFileSync(componentPath, 'utf8');

  for (const expected of [
    'KAYVORA home',
    'categoryLandings',
    'categoryPath(category.slug)',
    'Search KAYVORA',
    'aria-label="Account"',
    'aria-label="Checkout"',
    'subpage-header',
    'subpage-brand',
    'subpage-nav',
    'subpage-actions'
  ]) {
    assert.match(componentSource, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('subpage navigation CSS supports polished desktop and mobile layouts', () => {
  const cssSource = readFileSync('src/app/globals.css', 'utf8');

  assert.match(cssSource, /\.subpage-header\s*\{[\s\S]*grid-template-columns:\s*auto minmax\(0,\s*1fr\) auto/);
  assert.match(cssSource, /\.subpage-nav\s*\{[\s\S]*overflow-x:\s*auto/);
  assert.match(cssSource, /\.subpage-action\s*\{[\s\S]*border-radius:\s*999px/);
  assert.match(cssSource, /@media \(max-width:\s*760px\)\s*\{[\s\S]*\.subpage-header\s*\{[\s\S]*grid-template-columns:\s*1fr/);
});
