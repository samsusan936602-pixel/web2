import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import https from 'node:https';
import { CURRENT_PRODUCT_CATEGORIES } from './import-rules.mjs';
import {
  buildPublicProductCopy,
  PUBLIC_IMAGE_ROOT,
  PUBLIC_RETURN_NOTE,
  PUBLIC_SHIPPING_NOTE,
  safeImagePath,
  sanitizePublicProduct
} from './public-copy-rules.mjs';

const SOURCE_BASE_URL = process.env.MIRA_SOL_IMPORT_BASE_URL || '';
const SOURCE_COLLECTIONS = {
  Earrings: ['all-earrings', 'earrings', 'fashion-drops-chandeliers-earrings'],
  Necklaces: ['pendants-necklaces'],
  Rings: ['all-rings', 'cocktail-fashion-rings'],
  Bracelets: ['bracelets'],
  Pearls: [
    'the-look-of-real-wholesale-fashion-jewelry',
    'all-earrings',
    'pendants-necklaces',
    'all-rings',
    'bracelets',
    'lead-free-alloy-brass-fashion-jewelry',
    'fashion-jewelry-on-sale',
    'fashion-earrings-pendants-matching-sets',
    'heart-collection'
  ]
};

function assertSourceBaseUrl() {
  if (!SOURCE_BASE_URL) {
    throw new Error('Set MIRA_SOL_IMPORT_BASE_URL before running the curated product importer.');
  }
  return SOURCE_BASE_URL.replace(/\/+$/, '');
}

function requestBuffer(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': 'Mozilla/5.0 KAYVORA catalog import' } }, (response) => {
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          resolve(requestBuffer(new URL(response.headers.location, url).toString()));
          return;
        }
        if (response.statusCode !== 200) {
          reject(new Error(`GET ${url} returned ${response.statusCode}`));
          response.resume();
          return;
        }
        const chunks = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () => resolve(Buffer.concat(chunks)));
      })
      .on('error', reject);
  });
}

async function requestJson(url) {
  const buffer = await requestBuffer(url);
  return JSON.parse(buffer.toString('utf8'));
}

function tagValue(product, prefix) {
  const match = product.tags?.find((tag) => tag.toLowerCase().startsWith(prefix.toLowerCase()));
  return match ? match.slice(prefix.length).trim() : undefined;
}

function humanTitle(product) {
  return tagValue(product, 'Title:') || product.title || product.variants?.[0]?.sku || 'KAYVORA Jewelry Piece';
}

function stripHtml(value = '') {
  return String(value)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function imageUrl(product) {
  const image = product.images?.[0]?.src || product.image?.src || product.images?.[0];
  if (!image) return null;
  return String(image).startsWith('//') ? `https:${image}` : String(image);
}

function productHasPearl(product) {
  return JSON.stringify([product.title, product.product_type, product.tags, product.body_html]).toLowerCase().includes('pearl');
}

function productFitsCategory(product, category) {
  if (category === 'Pearls') return productHasPearl(product);
  const type = String(product.product_type || '').toLowerCase();
  if (category === 'Necklaces') return type.includes('necklace') || type.includes('pendant');
  return type.includes(category.toLowerCase().replace(/s$/, ''));
}

async function fetchCollectionProducts(handle) {
  const url = `${assertSourceBaseUrl()}/collections/${handle}/products.json?limit=250`;
  const json = await requestJson(url);
  return json.products || [];
}

async function downloadImage(remoteImageUrl, index) {
  if (!remoteImageUrl) return null;
  const buffer = await requestBuffer(remoteImageUrl);
  const extension = extname(new URL(remoteImageUrl).pathname) || '.jpg';
  const publicPath = safeImagePath(index, extension);
  mkdirSync(`public${PUBLIC_IMAGE_ROOT}`, { recursive: true });
  writeFileSync(`public${publicPath}`, buffer);
  return {
    publicPath,
    digest: createHash('sha1').update(buffer).digest('hex').slice(0, 12)
  };
}

function optionForCategory(category, product) {
  const plating = tagValue(product, 'Jewelry Plating Color:') || tagValue(product, 'Plating Color_');
  if (category === 'Rings') {
    const sizes = product.tags
      ?.filter((tag) => tag.startsWith('Ring Size:'))
      .map((tag) => tag.replace('Ring Size:', '').trim())
      .filter(Boolean);
    return { name: 'Size', values: sizes?.length ? [...new Set(sizes)].slice(0, 6) : ['6', '7', '8'] };
  }
  if (category === 'Necklaces') return { name: 'Length', values: [tagValue(product, 'Size:') || '18 Inch'] };
  if (category === 'Pearls') return { name: 'Style', values: [product.product_type || 'Pearl jewelry'] };
  return {
    name: 'Metal tone',
    values: [plating?.toLowerCase().includes('gold') ? 'Gold' : 'Silver']
  };
}

function draftProduct(product, category, localImage, index) {
  const variant = product.variants?.[0] || {};
  const price = Number(variant.price || product.price || 0) || Number(tagValue(product, 'Msrp:')?.replace(/[^0-9.]/g, '')) || 38;
  const option = optionForCategory(category, product);
  const title = humanTitle(product);

  return {
    title,
    category,
    price,
    currency: 'USD',
    image: localImage,
    imagePosition: 'center',
    description: stripHtml(product.body_html),
    gallery: [
      {
        src: localImage,
        alt: `${title} product image`,
        imagePosition: 'center',
        backgroundSize: 'contain'
      }
    ],
    material: tagValue(product, 'Materials:') || tagValue(product, 'Materials_'),
    stoneType: tagValue(product, 'Materials:'),
    platingType: tagValue(product, 'Jewelry Plating Color:') || tagValue(product, 'Plating Color_'),
    closureType: tagValue(product, 'Backing:') || tagValue(product, 'Necklace Clasp:'),
    dimensions: tagValue(product, 'Size:'),
    inventoryStatus: variant.available ? 'in_stock' : 'review_pending',
    sourceReviewStatus: 'approved_import',
    options: [option],
    variants: option.values.map((value, variantIndex) => ({
      id: `var-draft-${index + 1}-${variantIndex + 1}`,
      sku: `MS-DRAFT-${index + 1}-${variantIndex + 1}`,
      price,
      selectedOptions: { [option.name]: value }
    })),
    tags: [category === 'Pearls' || productHasPearl(product) ? 'pearls' : 'everyday']
  };
}

export async function importCuratedProducts({ perCategory = 25 } = {}) {
  const imported = [];
  const audit = [];
  const seenProductIds = new Set();

  for (const category of CURRENT_PRODUCT_CATEGORIES) {
    const categoryProducts = [];
    for (const handle of SOURCE_COLLECTIONS[category]) {
      const products = await fetchCollectionProducts(handle);
      for (const product of products) {
        if (seenProductIds.has(`${category}:${product.id}`)) continue;
        if (!productFitsCategory(product, category)) continue;
        if (!imageUrl(product)) continue;
        categoryProducts.push(product);
        seenProductIds.add(`${category}:${product.id}`);
        if (categoryProducts.length >= perCategory) break;
      }
      if (categoryProducts.length >= perCategory) break;
    }

    if (categoryProducts.length < perCategory) {
      throw new Error(`Only found ${categoryProducts.length} source product(s) for ${category}; need ${perCategory}.`);
    }

    for (const product of categoryProducts.slice(0, perCategory)) {
      const image = await downloadImage(imageUrl(product), imported.length);
      const publicProduct = sanitizePublicProduct(draftProduct(product, category, image.publicPath, imported.length), imported.length);
      imported.push(publicProduct);
      audit.push({
        referenceKey: createHash('sha1').update(`${product.id}:${product.handle}`).digest('hex').slice(0, 16),
        sourceProductId: String(product.id),
        sourceHandle: product.handle,
        sourceImageDigest: image.digest,
        category
      });
    }
  }

  mkdirSync('data/storefront', { recursive: true });
  mkdirSync('data/import', { recursive: true });
  writeFileSync('data/storefront/imported-products.json', `${JSON.stringify(imported, null, 2)}\n`);
  writeFileSync('data/import/catalog-source-audit.json', `${JSON.stringify(audit, null, 2)}\n`);
  return { imported, audit };
}

export { buildPublicProductCopy, PUBLIC_RETURN_NOTE, PUBLIC_SHIPPING_NOTE };

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const result = await importCuratedProducts({ perCategory: 25 });
  console.log(`Imported ${result.imported.length} curated product(s).`);
}
