import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('standalone product images render without contact-sheet cropping', () => {
  const storefront = readFileSync('src/components/StorefrontClient.tsx', 'utf8');
  const productDetail = readFileSync('src/components/ProductDetailClient.tsx', 'utf8');
  const css = readFileSync('src/app/globals.css', 'utf8');

  assert.match(storefront, /isStandaloneProductImage/);
  assert.match(storefront, /className="product-photo"/);
  assert.match(productDetail, /pdp-gallery-main \$\{activeGalleryStandalone \? 'standalone'/);
  assert.match(css, /\.product-image-frame\.standalone/);
  assert.match(css, /\.product-photo[\s\S]*object-fit: contain/);
  assert.match(css, /\.pdp-gallery-main\.standalone img[\s\S]*object-fit: contain/);
});
