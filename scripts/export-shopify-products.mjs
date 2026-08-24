import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_ORIGIN = 'https://orscmakeyon.com';
const PRODUCT_CATEGORY = 'Apparel & Accessories > Jewelry';
const OUTPUT_PATH = 'output/shopify/kayvora-products.csv';
const PUBLIC_CATALOG_PATH = 'data/storefront/imported-products.json';
const FORBIDDEN_TEXT = ['sourceurl', 'sourcedomain', 'marketplace', 'source audit', 'audit field', 'internal note'];

export const SHOPIFY_HEADERS = [
  'Handle',
  'Title',
  'Body (HTML)',
  'Vendor',
  'Product Category',
  'Type',
  'Tags',
  'Published',
  'Option1 Name',
  'Option1 Value',
  'Variant SKU',
  'Variant Inventory Tracker',
  'Variant Inventory Policy',
  'Variant Fulfillment Service',
  'Variant Price',
  'Variant Requires Shipping',
  'Variant Taxable',
  'Image Src',
  'Image Position',
  'Image Alt Text',
  'SEO Title',
  'SEO Description',
  'Collection',
  'Status'
];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clamp(value, maximumLength) {
  return String(value ?? '').trim().slice(0, maximumLength);
}

function descriptionDetail(label, value) {
  if (!value) return '';
  return `<li><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</li>`;
}

export function buildDescription(product) {
  const details = [
    descriptionDetail('Material', product.material),
    descriptionDetail('Dimensions', product.dimensions),
    descriptionDetail('Care', product.care),
    descriptionDetail('Shipping', product.shippingNote),
    descriptionDetail('Returns', product.returnNote)
  ].filter(Boolean);

  return [`<p>${escapeHtml(product.description)}</p>`, details.length ? `<ul>${details.join('')}</ul>` : ''].filter(Boolean).join('');
}

function productTags(product) {
  return [...new Set([...(product.tags || []), String(product.category || '').toLowerCase()])]
    .filter(Boolean)
    .join(', ');
}

function primaryVariant(product) {
  const variant = product.variants?.[0];
  if (!variant?.sku) throw new Error(`Product ${product.slug || product.title} is missing a public SKU.`);
  return variant;
}

export function buildShopifyRows(products) {
  return products.map((product) => {
    const variant = primaryVariant(product);
    const imagePath = String(product.image || '');

    if (!imagePath.startsWith('/images/catalog/curated/')) {
      throw new Error(`Product ${product.slug || product.title} has an unsupported image path.`);
    }

    return {
      Handle: product.slug,
      Title: product.title,
      'Body (HTML)': buildDescription(product),
      Vendor: 'KAYVORA',
      'Product Category': PRODUCT_CATEGORY,
      Type: product.category,
      Tags: productTags(product),
      Published: 'TRUE',
      'Option1 Name': 'Title',
      'Option1 Value': 'Default Title',
      'Variant SKU': variant.sku,
      'Variant Inventory Tracker': '',
      'Variant Inventory Policy': 'deny',
      'Variant Fulfillment Service': 'manual',
      'Variant Price': Number(variant.price).toFixed(2),
      'Variant Requires Shipping': 'TRUE',
      'Variant Taxable': 'TRUE',
      'Image Src': `${SITE_ORIGIN}${imagePath}`,
      'Image Position': '1',
      'Image Alt Text': product.gallery?.[0]?.alt || `${product.title} product image`,
      'SEO Title': clamp(product.seoTitle || product.title, 70),
      'SEO Description': clamp(product.seoDescription || product.description, 320),
      Collection: product.category,
      Status: 'active'
    };
  });
}

export function validateShopifyRows(rows) {
  if (rows.length !== 125) throw new Error(`Expected 125 Shopify products, received ${rows.length}.`);

  const handles = new Set();
  const skus = new Set();
  for (const row of rows) {
    if (!row.Handle || !row.Title || !row['Variant SKU'] || !row['Image Src']) {
      throw new Error('A Shopify row is missing required product identity data.');
    }
    if (handles.has(row.Handle)) throw new Error(`Duplicate Shopify handle: ${row.Handle}.`);
    if (skus.has(row['Variant SKU'])) throw new Error(`Duplicate Shopify SKU: ${row['Variant SKU']}.`);
    if (row.Status !== 'active' || row.Published !== 'TRUE') throw new Error(`Product ${row.Handle} is not configured for immediate sale.`);
    if (row['Option1 Name'] !== 'Title' || row['Option1 Value'] !== 'Default Title') throw new Error(`Product ${row.Handle} has an unsupported customer-facing option.`);
    if (!row['Image Src'].startsWith(`${SITE_ORIGIN}/images/catalog/curated/`)) throw new Error(`Product ${row.Handle} has an invalid public image URL.`);
    if (Object.keys(row).length !== SHOPIFY_HEADERS.length || !SHOPIFY_HEADERS.every((header) => header in row)) throw new Error(`Product ${row.Handle} does not match the Shopify CSV contract.`);
    if (FORBIDDEN_TEXT.some((term) => JSON.stringify(row).toLowerCase().includes(term))) throw new Error(`Product ${row.Handle} includes a restricted internal/source field.`);
    handles.add(row.Handle);
    skus.add(row['Variant SKU']);
  }
}

export function validateLocalImageAssets(products) {
  for (const product of products) {
    const imagePath = String(product.image || '').replace(/^\/+/, '');
    if (!imagePath || !existsSync(join('public', imagePath))) {
      throw new Error(`Local public image asset is missing for ${product.slug || product.title}.`);
    }
  }
}

function csvCell(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function serializeShopifyRows(rows) {
  return `${[SHOPIFY_HEADERS, ...rows.map((row) => SHOPIFY_HEADERS.map((header) => row[header]))]
    .map((row) => row.map(csvCell).join(','))
    .join('\n')}\n`;
}

export function exportShopifyProducts({ catalogPath = PUBLIC_CATALOG_PATH, outputPath = OUTPUT_PATH } = {}) {
  const products = JSON.parse(readFileSync(catalogPath, 'utf8'));
  validateLocalImageAssets(products);
  const rows = buildShopifyRows(products);
  validateShopifyRows(rows);
  mkdirSync(join(outputPath, '..'), { recursive: true });
  writeFileSync(outputPath, serializeShopifyRows(rows), 'utf8');
  return { outputPath, productCount: rows.length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const result = exportShopifyProducts();
  console.log(`Exported ${result.productCount} Shopify product(s) to ${result.outputPath}.`);
}
