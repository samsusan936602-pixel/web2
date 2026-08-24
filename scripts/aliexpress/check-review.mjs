import { readFileSync } from 'node:fs';
import { validateJewelryDraft } from './jewelry-normalizer.mjs';

const reviewProducts = JSON.parse(readFileSync('data/aliexpress/review-products.json', 'utf8'));
let failures = 0;

for (const product of reviewProducts) {
  const warnings = validateJewelryDraft(product);
  if (warnings.length) {
    failures += 1;
    console.log(`${product.sku || product.title}: ${warnings.join(', ')}`);
  }
}

if (failures) {
  console.error(`${failures} product(s) still need manual review.`);
  process.exit(1);
}

console.log(`Review check passed for ${reviewProducts.length} product(s).`);
