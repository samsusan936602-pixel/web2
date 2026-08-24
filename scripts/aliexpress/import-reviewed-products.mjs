import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { stripSourceFieldsForPublicProduct, validateJewelryDraft } from './jewelry-normalizer.mjs';

const reviewProducts = JSON.parse(readFileSync('data/aliexpress/review-products.json', 'utf8'));
const blocked = reviewProducts.filter((product) => validateJewelryDraft(product).length > 0);

if (blocked.length) {
  console.error('Import blocked. Clear warnings before importing:');
  for (const product of blocked) {
    console.error(`- ${product.sku || product.title}: ${validateJewelryDraft(product).join(', ')}`);
  }
  process.exit(1);
}

const publicProducts = reviewProducts.map(stripSourceFieldsForPublicProduct);
mkdirSync('data/storefront', { recursive: true });
writeFileSync('data/storefront/imported-products.json', `${JSON.stringify(publicProducts, null, 2)}\n`);
console.log(`Imported ${publicProducts.length} reviewed product(s) into data/storefront/imported-products.json`);
