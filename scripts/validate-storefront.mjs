import { readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { getPublicProducts, requiredFooterPolicySlugs } from './storefront-contract.mjs';

const requiredFiles = [
  'src/app/page.tsx',
  'src/app/globals.css',
  'src/app/products/[slug]/page.tsx',
  'src/app/policies/[slug]/page.tsx',
  'public/images/hero-jewelry.png',
  'public/images/products-contact.png',
  'public/images/lookbook-contact.png'
];

const forbiddenPublicPhrases = [
  'aliexpress.us/item',
  'hypoallergenic',
  'real diamond',
  'solid gold',
  'made in usa'
];

const failures = [];

for (const file of requiredFiles) {
  if (!existsSync(file)) failures.push(`Missing required file: ${file}`);
}

const products = getPublicProducts();
if (products.some((product) => 'sourceUrl' in product)) failures.push('Public product contract exposes sourceUrl.');
if (products.some((product) => product.variants.length === 0)) failures.push('A product has no variants.');
if (products.some((product) => product.options.length === 0)) failures.push('A product has no shopper options.');

const pageText = ['src/components/StorefrontClient.tsx', 'src/lib/catalog.ts']
  .map((file) => readFileSync(file, 'utf8').toLowerCase())
  .join('\n');

for (const phrase of forbiddenPublicPhrases) {
  if (pageText.includes(phrase)) failures.push(`Forbidden public phrase found: ${phrase}`);
}

const slugs = requiredFooterPolicySlugs();
for (const slug of ['privacy', 'terms', 'accessibility', 'prop-65', 'do-not-sell-share', 'material-disclosures']) {
  if (!slugs.includes(slug)) failures.push(`Missing policy slug: ${slug}`);
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log(`Storefront validation passed: ${products.length} products, ${slugs.length} policy links, clean public copy.`);
