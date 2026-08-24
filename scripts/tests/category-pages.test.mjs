import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const categorySourcePath = 'src/lib/categories.ts';
const categoryPagePath = 'src/app/categories/[slug]/page.tsx';
const storefrontSource = readFileSync('src/components/StorefrontClient.tsx', 'utf8');
const sitemapSource = readFileSync('src/app/sitemap.ts', 'utf8');
const typesSource = readFileSync('src/lib/types.ts', 'utf8');

const categorySlugs = ['earrings', 'necklaces', 'rings', 'bracelets', 'pearls', 'best-sellers'];

test('category landing config and route exist for all storefront category entries', () => {
  assert.equal(existsSync(categorySourcePath), true, 'src/lib/categories.ts should exist');
  assert.equal(existsSync(categoryPagePath), true, 'category landing route should exist');

  const categorySource = readFileSync(categorySourcePath, 'utf8');
  const categoryPageSource = readFileSync(categoryPagePath, 'utf8');

  for (const slug of categorySlugs) {
    assert.match(categorySource, new RegExp(`slug: '${slug}'`));
  }

  for (const expected of [
    'categoryLandings',
    'getCategoryLanding',
    'getCategoryProducts',
    'generateStaticParams',
    'category-hero',
    'category-hero-card',
    'category-edit-note',
    'category-product-grid',
    'category-trust-band',
    'category-care-links'
  ]) {
    assert.match(`${categorySource}\n${categoryPageSource}`, new RegExp(expected));
  }

  for (const forbidden of [/sourceUrl/, /sourceDomain/, /\baudit\b/i, /source category/i, /inventory/i, /rating/i]) {
    assert.doesNotMatch(`${categorySource}\n${categoryPageSource}`, forbidden);
  }
});

test('header, footer, and sitemap link to real category pages', () => {
  const categorySource = readFileSync(categorySourcePath, 'utf8');

  assert.match(storefrontSource, /categoryPath\(category\.slug\)/);
  for (const slug of categorySlugs) assert.match(categorySource, new RegExp(`/categories/\\$\\{slug\\}|slug: '${slug}'`));

  assert.match(sitemapSource, /categoryLandings/);
  assert.match(sitemapSource, /categoryUrl/);
});

test('best sellers remains a landing/filter entry, not a ProductCategory', () => {
  assert.doesNotMatch(typesSource, /Best Sellers/);

  const categorySource = existsSync(categorySourcePath) ? readFileSync(categorySourcePath, 'utf8') : '';
  assert.match(categorySource, /filterTag: 'best-sellers'/);
  assert.doesNotMatch(categorySource, /productCategory:\s*'Best Sellers'/);
});

test('category pages preserve standalone source image containment', () => {
  const categoryPageSource = readFileSync(categoryPagePath, 'utf8');
  const cssSource = readFileSync('src/app/globals.css', 'utf8');

  assert.match(categoryPageSource, /isStandaloneProductImage/);
  assert.match(categoryPageSource, /category-product-image \$\{standalone \? 'standalone' : ''\}/);
  assert.match(cssSource, /\.category-product-image\.standalone img/);
  assert.match(cssSource, /object-fit: contain/);
});
