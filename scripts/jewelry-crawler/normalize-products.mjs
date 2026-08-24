import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { normalizeJewelryCandidate } from './normalize-product.mjs';

export function normalizeRawProducts(rawProducts = []) {
  const drafts = rawProducts.map(normalizeJewelryCandidate);
  return {
    reviewProducts: drafts.filter((product) => product.status === 'needs_review'),
    rejectedProducts: drafts.filter((product) => product.status === 'rejected')
  };
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`) {
  const inputPath = process.argv[2] || 'data/import/raw-products.json';
  const rawProducts = JSON.parse(readFileSync(inputPath, 'utf8'));
  const normalized = normalizeRawProducts(rawProducts);
  mkdirSync('data/import', { recursive: true });
  writeFileSync('data/import/reviewed-products.json', `${JSON.stringify(normalized.reviewProducts, null, 2)}\n`);
  writeFileSync('data/import/rejected-products.json', `${JSON.stringify(normalized.rejectedProducts, null, 2)}\n`);
  console.log(`Normalized ${normalized.reviewProducts.length} review candidate(s); rejected ${normalized.rejectedProducts.length}.`);
}
