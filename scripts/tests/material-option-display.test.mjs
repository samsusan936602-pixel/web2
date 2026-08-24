import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('listing material controls render from material text instead of imported model options', () => {
  const storefront = readFileSync('src/components/StorefrontClient.tsx', 'utf8');
  const productDetail = readFileSync('src/components/ProductDetailClient.tsx', 'utf8');
  const materialOptions = readFileSync('src/lib/material-options.ts', 'utf8');

  assert.match(storefront, /materialOptionsFromText\(product\.material\)/);
  assert.match(storefront, /<p>\{product\.description\}<\/p>/);
  assert.match(storefront, /aria-label=\{`\$\{product\.title\} materials`\}/);
  assert.doesNotMatch(storefront, /<p>\{product\.material\}<\/p>/);
  assert.doesNotMatch(storefront, /product\.options\[0\]\?\.values\.map/);

  assert.match(productDetail, /<p>\{product\.material\}<\/p>/);
  assert.match(productDetail, /\/\^\(size\|length\)\$\/i\.test\(option\.name\)/);
  assert.doesNotMatch(productDetail, /<legend>Material<\/legend>/);
  assert.match(materialOptions, /text\.includes\('pending review'\)[\s\S]*return \[\]/);
});
