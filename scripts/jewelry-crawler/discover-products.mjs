import { mkdirSync, writeFileSync } from 'node:fs';
import { normalizeCategory } from './import-rules.mjs';

function domainFromUrl(sourceUrl) {
  try {
    return new URL(sourceUrl).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function parseArgList(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1 || !process.argv[index + 1]) return [];
  return process.argv[index + 1].split(',').map((value) => value.trim()).filter(Boolean);
}

export function discoverAllowlistedProducts({ allowlistDomains = [], urls = [], defaultCategory, rateLimitMs = 2000 }) {
  const allowlist = new Set(allowlistDomains.map((domain) => domain.toLowerCase()));
  const category = normalizeCategory(defaultCategory);
  const queued = [];
  const rejected = [];

  for (const sourceUrl of urls) {
    const sourceDomain = domainFromUrl(sourceUrl);
    if (!sourceDomain) {
      rejected.push({ sourceUrl, reason: 'invalid_url' });
      continue;
    }
    if (!allowlist.has(sourceDomain)) {
      rejected.push({ sourceUrl, sourceDomain, reason: 'domain_not_allowlisted' });
      continue;
    }
    if (!category) {
      rejected.push({ sourceUrl, sourceDomain, reason: 'category_not_in_current_catalog' });
      continue;
    }
    queued.push({
      sourceUrl,
      sourceDomain,
      category,
      rateLimitMs,
      robotsStatus: 'pending',
      tosStatus: 'pending',
      status: 'queued_for_manual_extraction'
    });
  }

  return { queued, rejected };
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`) {
  const urls = parseArgList('--urls');
  const allowlistDomains = parseArgList('--allowlist');
  const categoryIndex = process.argv.indexOf('--category');
  const rateLimitIndex = process.argv.indexOf('--rate-limit-ms');
  const defaultCategory = categoryIndex === -1 ? undefined : process.argv[categoryIndex + 1];
  const rateLimitMs = rateLimitIndex === -1 ? 2000 : Number(process.argv[rateLimitIndex + 1]);
  const discovery = discoverAllowlistedProducts({ allowlistDomains, urls, defaultCategory, rateLimitMs });
  mkdirSync('data/import', { recursive: true });
  writeFileSync('data/import/raw-products.discovery.json', `${JSON.stringify(discovery, null, 2)}\n`);
  console.log(`Queued ${discovery.queued.length}; rejected ${discovery.rejected.length}.`);
}
