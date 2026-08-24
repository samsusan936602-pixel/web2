export const CURRENT_PRODUCT_CATEGORIES = ['Earrings', 'Necklaces', 'Rings', 'Bracelets', 'Pearls'];

const INTERNAL_SOURCE_FIELDS = new Set([
  'sourceUrl',
  'sourceDomain',
  'sourceRecord',
  'sourceReviewStatus',
  'licenseStatus',
  'permissionStatus',
  'robotsStatus',
  'tosStatus',
  'crawlBatchId'
]);

export function normalizeCategory(value) {
  const normalized = String(value ?? '').trim().toLowerCase();
  return CURRENT_PRODUCT_CATEGORIES.find((category) => category.toLowerCase() === normalized) ?? null;
}

export function slugify(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function stripInternalSourceFields(value) {
  if (Array.isArray(value)) return value.map(stripInternalSourceFields);
  if (!value || typeof value !== 'object') return value;

  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !INTERNAL_SOURCE_FIELDS.has(key))
      .map(([key, child]) => [key, stripInternalSourceFields(child)])
  );
}

export function assertCurrentCategory(category) {
  const normalizedCategory = normalizeCategory(category);
  if (!normalizedCategory) {
    throw new Error(`Category must be one of current ProductCategory values: ${CURRENT_PRODUCT_CATEGORIES.join(', ')}`);
  }
  return normalizedCategory;
}
