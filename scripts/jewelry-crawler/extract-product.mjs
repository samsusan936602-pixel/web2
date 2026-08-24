import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

export function extractManualProductRecord(record) {
  return {
    ...record,
    extractionMode: 'manual_or_authorized_feed',
    status: 'raw_extracted'
  };
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`) {
  const inputPath = process.argv[2] || 'data/import/raw-products.discovery.json';
  const outputPath = process.argv[3] || 'data/import/raw-products.json';
  const discovery = JSON.parse(readFileSync(inputPath, 'utf8'));
  const rawProducts = (discovery.queued ?? []).map(extractManualProductRecord);
  mkdirSync('data/import', { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(rawProducts, null, 2)}\n`);
  console.log(`Prepared ${rawProducts.length} raw product shell(s) for manual product details.`);
}
