import { readFileSync, writeFileSync } from 'node:fs';
import { normalizeAliExpressJewelryProduct, validateJewelryDraft } from './jewelry-normalizer.mjs';

const raw = JSON.parse(readFileSync('data/aliexpress/raw-products.json', 'utf8'));
const reviewProducts = raw.map((item) => {
  const draft = normalizeAliExpressJewelryProduct(item);
  return {
    ...draft,
    warnings: validateJewelryDraft(draft)
  };
});

writeFileSync('data/aliexpress/review-products.json', `${JSON.stringify(reviewProducts, null, 2)}\n`);
console.log(`Normalized ${reviewProducts.length} product(s) into data/aliexpress/review-products.json`);
