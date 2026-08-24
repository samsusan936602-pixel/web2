import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, sep as pathSeparator } from 'node:path';
import { test } from 'node:test';

const mojibakeMarkers = ['\u5a55', '\u6fe0', '\u95b9', '\u745c', '\u95b3', '\u9227', '\u95bf', '\u59dd', '\u6d94'];

test('public footer copyright uses complete KAYVORA all-rights-reserved text', () => {
  const source = readFileSync('src/components/StorefrontClient.tsx', 'utf8');

  assert.equal(source.includes('&copy; 2026 KAYVORA. All rights reserved.'), true);
  assert.equal(source.includes('Copyright 2026 KAYVORA</span>'), false);
  assert.equal(source.includes('\u00a9 2026 KAYVORA'), false);
  assert.equal(source.includes('© 2026 KAYVORA'), false);
});

test('public brand copy uses KAYVORA without old brand mentions in policies', () => {
  const catalogSource = readFileSync('src/lib/catalog.ts', 'utf8');
  const storefrontSource = readFileSync('src/components/StorefrontClient.tsx', 'utf8');
  const layoutSource = readFileSync('src/app/layout.tsx', 'utf8');
  const importedProductsSource = readFileSync('data/storefront/imported-products.json', 'utf8');

  assert.match(storefrontSource, /KAYVORA/);
  assert.match(layoutSource, /KAYVORA \| Lightweight Luxury Jewelry/);
  assert.doesNotMatch(catalogSource, /orscmakeyon/i);
  assert.doesNotMatch(importedProductsSource, /orscmakeyon/i);
});

test('lessons learned documents are readable UTF-8 without mojibake markers', () => {
  const documents = [
    'docs/LESSONS_LEARNED.md',
    'D:/codex-project/LESSONS_LEARNED.md'
  ];

  for (const documentPath of documents) {
    const text = readFileSync(documentPath, 'utf8');
    for (const marker of mojibakeMarkers) {
      assert.equal(
        text.includes(marker),
        false,
        `${documentPath} contains mojibake marker: ${marker}`
      );
    }
  }
});

const importedProducts = JSON.parse(readFileSync('data/storefront/imported-products.json', 'utf8'));
const oldBrandToken = ['j', 'goodin'].join('');
const legacyVendorWord = ['sup', 'plier'].join('');
const forbiddenLegacyMarkers = [
  new RegExp(`j\\s*goodin`, 'i'),
  new RegExp(oldBrandToken, 'i'),
  new RegExp(`\\b${legacyVendorWord}\\b`, 'i'),
  new RegExp(`/images/${legacyVendorWord}s/`, 'i'),
  new RegExp(`${legacyVendorWord}-import`, 'i'),
  new RegExp(`${legacyVendorWord}Name`, 'i')
];

const customerFacingFields = [
  'title',
  'description',
  'badges',
  'gallery',
  'material',
  'care',
  'shippingNote',
  'returnNote',
  'materialNotes',
  'seoTitle',
  'seoDescription'
];

const forbiddenProductCopy = [
  ...forbiddenLegacyMarkers,
  /\bSKU\b/i,
  /\bMAP\b/i,
  /\bsourced from\b/i,
  /\bsource catalog\b/i,
  new RegExp(`\\bfrom a ${legacyVendorWord} catalog\\b`, 'i'),
  /\bselected for kayvora\b/i,
  /\bselected by kayvora\b/i,
  /\bimport(?:ed)?\b/i
];

function publicCopyFor(product) {
  return customerFacingFields.map((field) => JSON.stringify(product[field] ?? '')).join('\n');
}

test('imported customer-facing product copy does not expose legacy source or import language', () => {
  for (const product of importedProducts) {
    const copy = publicCopyFor(product);
    for (const pattern of forbiddenProductCopy) {
      assert.doesNotMatch(copy, pattern, `${product.slug} exposes forbidden public copy ${pattern}`);
    }
  }
});

test('imported public product titles are customer-readable and not SKU-like', () => {
  for (const product of importedProducts) {
    assert.doesNotMatch(product.title, /^[A-Z]?\d{4,}[A-Z0-9-]*$/i, `${product.slug} title looks like a SKU`);
    assert.ok(product.title.length <= 64, `${product.slug} title is too long for product cards`);
    assert.ok(product.description.length <= 180, `${product.slug} description should be concise`);
  }
});

test('project text and filenames do not retain legacy vendor markers', () => {
  const ignoredPathParts = [
    `${pathSeparator}node_modules${pathSeparator}`,
    `${pathSeparator}.next${pathSeparator}`,
    `${pathSeparator}out${pathSeparator}`,
    `${pathSeparator}.git${pathSeparator}`,
    `${pathSeparator}tmp${pathSeparator}`,
    `${pathSeparator}public${pathSeparator}images${pathSeparator}`
  ];
  const ignoredFiles = new Set(['package-lock.json', 'tsconfig.tsbuildinfo']);
  const binaryExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico']);
  const root = process.cwd();
  const stack = [root];
  const failures = [];

  while (stack.length) {
    const directory = stack.pop();
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const fullPath = join(directory, entry.name);
      const relativePath = fullPath.slice(root.length + 1);
      if (ignoredPathParts.some((part) => fullPath.includes(part))) continue;
      if (entry.isDirectory()) {
        stack.push(fullPath);
        continue;
      }
      if (!entry.isFile()) continue;
      if (ignoredFiles.has(entry.name) || binaryExtensions.has(extname(entry.name).toLowerCase())) continue;

      const pathText = relativePath.replace(/\\/g, '/');
      for (const marker of forbiddenLegacyMarkers) {
        if (marker.test(pathText)) failures.push(`${relativePath} filename contains ${marker}`);
      }

      const source = readFileSync(fullPath, 'utf8');
      for (const marker of forbiddenLegacyMarkers) {
        if (marker.test(source)) failures.push(`${relativePath} contains ${marker}`);
      }
    }
  }

  assert.deepEqual(failures, []);
});
