import { mkdirSync, writeFileSync } from 'node:fs';
import process from 'node:process';

function readArg(name, fallback = '') {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

function parseList(value) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

async function captureUrl(url) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  const product = await page.evaluate(() => {
    const title =
      document.querySelector('h1')?.textContent?.trim() ||
      document.querySelector('[data-pl="product-title"]')?.textContent?.trim() ||
      document.title;
    const images = [...document.images]
      .map((image) => ({
        url: image.currentSrc || image.src,
        width: image.naturalWidth,
        height: image.naturalHeight
      }))
      .filter((image) => image.url && image.width >= 600 && image.height >= 600)
      .slice(0, 12);
    return { title, images };
  });
  await browser.close();
  return {
    sourceUrl: url,
    title: product.title,
    sku: '',
    category: readArg('category', 'earrings'),
    images: product.images,
    options: [],
    variants: [],
    specifications: {},
    capturedAt: new Date().toISOString(),
    provider: 'web'
  };
}

async function main() {
  const urls = parseList(readArg('urls'));
  const keywords = parseList(readArg('keywords', 'pearl earrings,gold plated necklace,stacking rings'));
  mkdirSync('data/aliexpress', { recursive: true });

  let products = [];
  if (urls.length) {
    products = await Promise.all(urls.map(captureUrl));
  } else {
    products = keywords.map((keyword, index) => ({
      sourceUrl: '',
      title: keyword,
      sku: `PENDING-${String(index + 1).padStart(3, '0')}`,
      category: readArg('category', 'earrings'),
      images: [],
      options: [],
      variants: [],
      specifications: {},
      capturedAt: new Date().toISOString(),
      provider: 'keyword-seed',
      needsSourceUrl: true
    }));
  }

  writeFileSync('data/aliexpress/raw-products.json', `${JSON.stringify(products, null, 2)}\n`);
  console.log(`Collected ${products.length} AliExpress jewelry candidate(s) into data/aliexpress/raw-products.json`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
