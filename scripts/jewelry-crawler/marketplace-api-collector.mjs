import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CURRENT_PRODUCT_CATEGORIES, normalizeCategory, slugify } from './import-rules.mjs';
import {
  MARKETPLACE_SOURCE_POLICIES,
  PRODUCT_COUNT_TARGETS,
  buildMarketplaceSourcePlan
} from './marketplace-source-policy.mjs';

const POSITIONING_SEEDS = {
  Earrings: [
    'gold plated stainless steel pearl earrings',
    'cubic zirconia everyday studs',
    'gold plated hoop earrings gift ready'
  ],
  Necklaces: [
    'gold plated stainless steel layering necklace',
    'pearl pendant necklace everyday',
    'cubic zirconia delicate necklace'
  ],
  Rings: [
    'gold plated stainless steel stacking ring',
    'pearl ring gold plated',
    'cubic zirconia minimal ring'
  ],
  Bracelets: [
    'gold plated stainless steel chain bracelet',
    'pearl bracelet everyday',
    'cubic zirconia tennis bracelet'
  ],
  Pearls: [
    'freshwater pearl jewelry gold plated',
    'pearl earrings necklace bracelet set',
    'cultured pearl everyday jewelry'
  ]
};

function hasAllCredentials(requiredEnv, env) {
  const missingEnv = requiredEnv.filter((name) => !env[name]);
  return { ready: missingEnv.length === 0, missingEnv };
}

export function buildMarketplaceResearchSeeds() {
  return CURRENT_PRODUCT_CATEGORIES.flatMap((category) =>
    POSITIONING_SEEDS[category].map((query) => ({
      category,
      query,
      positioning: 'KAYVORA everyday lightweight luxury, layering, gift-ready jewelry'
    }))
  );
}

export function summarizeCollectionReadiness(sources, env = process.env) {
  const plan = buildMarketplaceSourcePlan(sources);
  const ready = [];
  const blocked = [];

  for (const source of plan.accepted) {
    const policy = MARKETPLACE_SOURCE_POLICIES[source.marketplace];
    const credentials = hasAllCredentials(policy.credentialEnv, env);
    const item = { ...source, requiredEnv: policy.credentialEnv, missingEnv: credentials.missingEnv };
    if (credentials.ready) ready.push(item);
    else blocked.push(item);
  }

  return { ready, blocked, rejected: plan.rejected };
}

export function buildApiCollectionTasks(sources, env = process.env) {
  const seeds = buildMarketplaceResearchSeeds();
  const readiness = summarizeCollectionReadiness(sources, env);
  const sourceItems = [...readiness.ready, ...readiness.blocked];

  return sourceItems.flatMap((source) =>
    Object.entries(source.categoryTargets ?? {}).map(([category, requestedCount]) => {
      const normalizedCategory = normalizeCategory(category);
      const categorySeeds = seeds.filter((seed) => seed.category === normalizedCategory).map((seed) => seed.query);
      return {
        id: slugify(`${source.marketplace}-${source.accessMode}-${normalizedCategory}`),
        marketplace: source.marketplace,
        accessMode: source.accessMode,
        category: normalizedCategory,
        requestedCount: Math.max(Number(requestedCount), PRODUCT_COUNT_TARGETS[normalizedCategory].minimumApprovedProducts),
        queries: categorySeeds,
        status: readiness.ready.includes(source) ? 'ready' : 'needs_credentials',
        missingEnv: source.missingEnv ?? []
      };
    })
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const defaultSources = [
    {
      marketplace: 'aliexpress',
      accessMode: 'affiliate_api',
      categoryTargets: Object.fromEntries(CURRENT_PRODUCT_CATEGORIES.map((category) => [category, 25]))
    },
    {
      marketplace: 'amazon',
      accessMode: 'product_advertising_api',
      categoryTargets: Object.fromEntries(CURRENT_PRODUCT_CATEGORIES.map((category) => [category, 25]))
    },
    {
      marketplace: 'shopee',
      accessMode: 'open_platform',
      categoryTargets: Object.fromEntries(CURRENT_PRODUCT_CATEGORIES.map((category) => [category, 25]))
    }
  ];
  const tasks = buildApiCollectionTasks(defaultSources);
  mkdirSync('data/import', { recursive: true });
  writeFileSync('data/import/marketplace-api-tasks.json', `${JSON.stringify(tasks, null, 2)}\n`);
  console.log(`Prepared ${tasks.length} marketplace API collection task(s).`);
}
