import { normalizeCategory, slugify } from './import-rules.mjs';
import { reviewImagesForImport } from './image-quality.mjs';

const REAL_OPTION_NAMES = new Map([
  ['metal tone', 'Metal tone'],
  ['length', 'Length'],
  ['size', 'Size'],
  ['ring size', 'Size'],
  ['stone color', 'Stone color'],
  ['set count', 'Set count'],
  ['pack size', 'Set count'],
  ['closure type', 'Closure type']
]);

const BLOCKED_CLAIMS = ['hypoallergenic', 'solid gold', 'real diamond', 'made in usa'];

function cleanTitle(value) {
  let title = String(value ?? 'Untitled Jewelry Piece');
  for (const claim of BLOCKED_CLAIMS) {
    title = title.replace(new RegExp(`\\b${claim}\\b`, 'gi'), '');
  }
  return title.replace(/\s+/g, ' ').trim();
}

function removedClaimsFrom(value) {
  const text = String(value ?? '').toLowerCase();
  return BLOCKED_CLAIMS.filter((claim) => text.includes(claim));
}

function normalizeOptions(options = []) {
  return options
    .map((option) => {
      const canonicalName = REAL_OPTION_NAMES.get(String(option.name ?? '').trim().toLowerCase());
      return {
        name: canonicalName,
        values: [...new Set((option.values ?? []).map((value) => String(value).trim()).filter(Boolean))]
      };
    })
    .filter((option) => option.name && option.values.length > 0);
}

function normalizeVariants(variants = [], options = [], fallbackSku = 'MS-IMPORT') {
  const allowedOptions = new Set(options.map((option) => option.name));
  return variants.map((variant, index) => ({
    id: `var-${slugify(variant.sku || `${fallbackSku}-${index + 1}`)}`,
    sku: String(variant.sku || `${fallbackSku}-${index + 1}`).trim(),
    price: Number(variant.price ?? 0),
    selectedOptions: Object.fromEntries(
      Object.entries(variant.optionValues ?? {})
        .map(([name, value]) => [REAL_OPTION_NAMES.get(String(name).trim().toLowerCase()) ?? name, String(value).trim()])
        .filter(([name, value]) => allowedOptions.has(name) && Boolean(value))
    )
  }));
}

export function normalizeJewelryCandidate(input) {
  const category = normalizeCategory(input.category);
  const imageReview = reviewImagesForImport(input.images);
  const options = normalizeOptions(input.options);
  const title = cleanTitle(input.title);
  const sku = String(input.sku ?? '').trim();
  const rejectionReasons = [];

  if (!category) rejectionReasons.push('category_not_in_current_catalog');
  if (!imageReview.passesMinimum) rejectionReasons.push('insufficient_clean_images');
  if (!sku) rejectionReasons.push('missing_sku');

  return {
    sourceUrl: input.sourceUrl,
    sourceDomain: input.sourceDomain,
    licenseStatus: input.licenseStatus,
    permissionStatus: input.permissionStatus,
    title,
    slug: slugify(input.slug || title),
    category,
    sku,
    price: Number(input.price ?? input.variants?.[0]?.price ?? 0),
    currency: 'USD',
    image: imageReview.accepted[0]?.src,
    imagePosition: imageReview.accepted[0]?.imagePosition ?? 'center',
    gallery: imageReview.accepted,
    badges: input.badges ?? [],
    material: input.material ?? input.specifications?.material ?? 'Material pending review',
    care: input.care ?? 'Care instructions pending review.',
    shippingNote: input.shippingNote ?? 'Prepared for trackable shipping after order confirmation.',
    returnNote: input.returnNote ?? 'Eligible unworn items may be returned within 30 days with original packaging.',
    options,
    variants: normalizeVariants(input.variants, options, sku),
    tags: input.tags ?? [],
    materialNotes: input.materialNotes,
    dimensions: input.dimensions,
    closureType: input.closureType ?? input.specifications?.closure,
    stoneType: input.stoneType ?? input.specifications?.stone,
    platingType: input.platingType,
    packageIncludes: input.packageIncludes,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
    removedClaims: removedClaimsFrom(`${input.title ?? ''} ${input.description ?? ''}`),
    imageReview,
    status: rejectionReasons.length ? 'rejected' : 'needs_review',
    rejectionReasons
  };
}
