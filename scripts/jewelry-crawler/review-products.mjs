import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { normalizeCategory } from './import-rules.mjs';

function isImportReady(product) {
  return product.status === 'approved' &&
    Boolean(normalizeCategory(product.category)) &&
    (product.gallery?.length ?? 0) >= 2 &&
    (product.options?.length ?? 0) >= 1 &&
    (product.variants?.length ?? 0) >= 1;
}

export function splitReviewProducts(products = []) {
  return {
    approved: products.filter(isImportReady),
    needsReview: products.filter((product) => product.status !== 'approved'),
    rejected: products.filter((product) => product.status === 'approved' && !isImportReady(product))
  };
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`) {
  const inputPath = process.argv[2] || 'data/import/reviewed-products.json';
  const products = JSON.parse(readFileSync(inputPath, 'utf8'));
  const split = splitReviewProducts(products);
  mkdirSync('data/import', { recursive: true });
  writeFileSync('data/import/approved-products.json', `${JSON.stringify(split.approved, null, 2)}\n`);
  writeFileSync('data/import/rejected-products.json', `${JSON.stringify(split.rejected, null, 2)}\n`);
  console.log(`Approved ${split.approved.length}; needs review ${split.needsReview.length}; rejected ${split.rejected.length}.`);
  if (split.rejected.length || split.needsReview.length) process.exit(1);
}
