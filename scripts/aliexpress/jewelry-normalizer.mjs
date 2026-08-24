const REAL_OPTION_NAMES = new Set([
  'metal tone',
  'color',
  'ring size',
  'length',
  'pack size',
  'style',
  'size'
]);

const CANONICAL_OPTION_NAMES = new Map([
  ['metal tone', 'Metal tone'],
  ['color', 'Color'],
  ['ring size', 'Ring size'],
  ['length', 'Length'],
  ['pack size', 'Pack size'],
  ['style', 'Style'],
  ['size', 'Size']
]);

const BLOCKED_CLAIMS = [
  ['hypoallergenic', 'blocked_claim_hypoallergenic'],
  ['solid gold', 'blocked_claim_solid_gold'],
  ['real diamond', 'blocked_claim_real_diamond'],
  ['made in usa', 'blocked_claim_made_in_usa']
];

export const PUBLIC_POLICY_LINKS = [
  { slug: 'shipping', label: 'Shipping' },
  { slug: 'returns', label: 'Returns & Exchanges' },
  { slug: 'privacy', label: 'Privacy Policy' },
  { slug: 'terms', label: 'Terms of Service' },
  { slug: 'accessibility', label: 'Accessibility Statement' },
  { slug: 'prop-65', label: 'CA Prop 65 Notice' },
  { slug: 'do-not-sell-share', label: 'Do Not Sell/Share My Personal Information' },
  { slug: 'material-disclosures', label: 'Material Disclosures' },
  { slug: 'care-guide', label: 'Care Guide' }
];

function canonicalOptionName(value) {
  const key = value.toLowerCase().replace(/\s+/g, ' ').trim();
  return CANONICAL_OPTION_NAMES.get(key) ?? value;
}

function sanitizeTitle(title) {
  return title
    .replace(/\b(hypoallergenic|real diamond|made in usa|solid gold)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractBlockedClaims(text) {
  const lower = text.toLowerCase();
  return BLOCKED_CLAIMS
    .filter(([claim]) => lower.includes(claim))
    .map(([claim]) => claim);
}

function normalizeOptions(options = []) {
  return options
    .map((option) => ({
      name: canonicalOptionName(String(option.name ?? '').trim()),
      values: [...new Set((option.values ?? []).map((value) => String(value).trim()).filter(Boolean))]
    }))
    .filter((option) => REAL_OPTION_NAMES.has(option.name.toLowerCase()) && option.values.length > 0);
}

function normalizeImages(images = []) {
  const seen = new Set();
  return images.filter((image) => {
    if (!image?.url || image.hasWatermark || image.hasMeasurementOverlay) return false;
    if ((image.width ?? 0) < 1000 || (image.height ?? 0) < 1000) return false;
    if (seen.has(image.url)) return false;
    seen.add(image.url);
    return true;
  });
}

export function normalizeAliExpressJewelryProduct(input) {
  const title = sanitizeTitle(String(input.title ?? 'Untitled Jewelry Piece'));
  const options = normalizeOptions(input.options);
  const allowedOptionNames = new Set(options.map((option) => option.name));
  const variants = (input.variants ?? []).map((variant, index) => ({
    id: `${input.sku ?? 'AE'}-${index + 1}`,
    sku: variant.sku,
    price: Number(variant.price ?? 0),
    optionValues: Object.fromEntries(
      Object.entries(variant.optionValues ?? {})
        .map(([name, value]) => [canonicalOptionName(name), value])
        .filter(([name]) => allowedOptionNames.has(name))
    )
  }));

  return {
    sourceUrl: input.sourceUrl,
    title,
    sku: input.sku,
    category: input.category,
    galleryImages: normalizeImages(input.images),
    options,
    variants,
    specifications: input.specifications ?? {},
    claims: [],
    removedClaims: extractBlockedClaims(input.title ?? ''),
    status: 'needs_review'
  };
}

export function validateJewelryDraft(draft) {
  const warnings = [];
  const titleAndSpecs = `${draft.title} ${Object.values(draft.specifications ?? {}).join(' ')}`.toLowerCase();

  for (const [claim, warning] of BLOCKED_CLAIMS) {
    if (titleAndSpecs.includes(claim) || draft.removedClaims?.includes(claim)) warnings.push(warning);
  }

  const packOption = draft.options?.find((option) => option.name.toLowerCase() === 'pack size');
  if (packOption && draft.variants?.length >= 2) {
    const sorted = [...draft.variants].sort((a, b) => {
      const aPack = Number(String(a.optionValues?.['Pack size'] ?? '').match(/\d+/)?.[0] ?? 1);
      const bPack = Number(String(b.optionValues?.['Pack size'] ?? '').match(/\d+/)?.[0] ?? 1);
      return aPack - bPack;
    });
    for (let index = 1; index < sorted.length; index += 1) {
      if (sorted[index].price <= sorted[index - 1].price) {
        warnings.push('price_not_increasing_for_pack_size');
        break;
      }
    }
  }

  if (!draft.galleryImages?.length) warnings.push('missing_clean_images');
  if (!draft.sku) warnings.push('missing_sku');
  return [...new Set(warnings)];
}

export function stripSourceFieldsForPublicProduct(draft) {
  const { sourceUrl, ...publicProduct } = draft;
  return {
    ...publicProduct,
    variants: publicProduct.variants.map(({ sourceUrl: _sourceUrl, ...variant }) => variant)
  };
}
