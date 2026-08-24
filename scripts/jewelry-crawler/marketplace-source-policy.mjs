import { CURRENT_PRODUCT_CATEGORIES, normalizeCategory } from './import-rules.mjs';

export const PRODUCT_COUNT_TARGETS = Object.fromEntries(
  CURRENT_PRODUCT_CATEGORIES.map((category) => [category, { minimumApprovedProducts: 25 }])
);

export const MARKETPLACE_SOURCE_POLICIES = {
  aliexpress: {
    label: 'AliExpress',
    allowedAccessModes: ['affiliate_api', 'open_api', 'seller_feed', 'manual_authorized_url'],
    credentialEnv: ['ALIEXPRESS_APP_KEY', 'ALIEXPRESS_APP_SECRET']
  },
  amazon: {
    label: 'Amazon',
    allowedAccessModes: ['product_advertising_api', 'creators_api', 'selling_partner_api', 'seller_feed', 'manual_authorized_url'],
    credentialEnv: ['AMAZON_ACCESS_KEY', 'AMAZON_SECRET_KEY', 'AMAZON_PARTNER_TAG']
  },
  shopee: {
    label: 'Shopee',
    allowedAccessModes: ['open_platform', 'seller_feed', 'manual_authorized_url'],
    credentialEnv: ['SHOPEE_PARTNER_ID', 'SHOPEE_PARTNER_KEY']
  }
};

export function validateMarketplaceSource(source) {
  const marketplace = String(source.marketplace ?? '').toLowerCase();
  const policy = MARKETPLACE_SOURCE_POLICIES[marketplace];
  const reasons = [];

  if (!policy) {
    reasons.push('marketplace_not_supported');
  } else if (!policy.allowedAccessModes.includes(source.accessMode)) {
    reasons.push('access_mode_not_allowed');
  }

  for (const category of Object.keys(source.categoryTargets ?? {})) {
    if (!normalizeCategory(category)) reasons.push('category_not_in_current_catalog');
  }

  return { valid: reasons.length === 0, reasons: [...new Set(reasons)] };
}

export function buildMarketplaceSourcePlan(sources = []) {
  const accepted = [];
  const rejected = [];

  for (const source of sources) {
    const validation = validateMarketplaceSource(source);
    if (!validation.valid) {
      rejected.push({ source, reasons: validation.reasons });
      continue;
    }

    accepted.push({
      ...source,
      marketplace: String(source.marketplace).toLowerCase(),
      categoryTargets: Object.fromEntries(
        Object.entries(source.categoryTargets ?? {}).map(([category, count]) => [normalizeCategory(category), Number(count)])
      )
    });
  }

  return {
    accepted,
    rejected,
    categoryMinimums: PRODUCT_COUNT_TARGETS
  };
}
