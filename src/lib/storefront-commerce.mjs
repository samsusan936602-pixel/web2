export const PUBLIC_CATEGORIES = ['Earrings', 'Necklaces', 'Rings', 'Bracelets', 'Pearls'];
export const CATEGORY_SLUGS = new Map(PUBLIC_CATEGORIES.map((category) => [slugify(category), category]));
export const PRICE_BUCKETS = new Set(['under-60', '60-80', '80-plus']);
export const SORT_KEYS = new Set(['featured', 'price-asc', 'price-desc', 'newest', 'best-sellers']);
export const CART_STORAGE_KEY = 'kayvora-cart-v1';
export const WISHLIST_STORAGE_KEY = 'kayvora-wishlist-v1';
export const RECENT_SEARCHES_STORAGE_KEY = 'kayvora-recent-searches-v1';

export function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeQuery(value) {
  return String(value || '').trim().toLowerCase();
}

function productSearchText(product) {
  return [
    product.title,
    product.material,
    product.category,
    ...(product.tags || [])
  ]
    .join(' ')
    .toLowerCase();
}

export function searchProducts(products, query) {
  const needle = normalizeQuery(query);
  if (!needle) return [];
  return products.filter((product) => productSearchText(product).includes(needle));
}

function sanitizeTag(value) {
  const slug = slugify(value);
  return slug || '';
}

function sanitizeMaterial(value) {
  const slug = slugify(value);
  return slug || '';
}

export function parseFilterState(searchParams) {
  const params = searchParams instanceof URLSearchParams ? searchParams : new URLSearchParams(searchParams || '');
  const categorySlug = slugify(params.get('category'));
  const price = params.get('price') || '';
  const sort = params.get('sort') || '';

  return {
    category: CATEGORY_SLUGS.has(categorySlug) ? categorySlug : '',
    material: sanitizeMaterial(params.get('material')),
    price: PRICE_BUCKETS.has(price) ? price : '',
    tag: sanitizeTag(params.get('tag')),
    sort: SORT_KEYS.has(sort) ? sort : 'featured'
  };
}

export function serializeFilterState(state) {
  const params = new URLSearchParams();
  if (state.category && CATEGORY_SLUGS.has(state.category)) params.set('category', state.category);
  if (state.material) params.set('material', state.material);
  if (state.price && PRICE_BUCKETS.has(state.price)) params.set('price', state.price);
  if (state.tag) params.set('tag', state.tag);
  if (state.sort && state.sort !== 'featured' && SORT_KEYS.has(state.sort)) params.set('sort', state.sort);
  return params;
}

function matchesMaterial(product, material) {
  if (!material) return true;
  const text = slugify(product.material);
  if (material === 'pearls') return text.includes('pearl');
  if (material === 'cz') return text.includes('cubic-zirconia') || /\bcz\b/i.test(product.material);
  return text.includes(material);
}

function matchesPrice(product, price) {
  if (!price) return true;
  if (price === 'under-60') return product.price < 60;
  if (price === '60-80') return product.price >= 60 && product.price <= 80;
  if (price === '80-plus') return product.price > 80;
  return true;
}

function sortProducts(products, sort) {
  const sorted = [...products];
  if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price || a.title.localeCompare(b.title));
  if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price || a.title.localeCompare(b.title));
  if (sort === 'newest') sorted.sort((a, b) => String(b.id).localeCompare(String(a.id)));
  if (sort === 'best-sellers') {
    sorted.sort((a, b) => Number(b.tags?.includes('best-sellers')) - Number(a.tags?.includes('best-sellers')) || a.title.localeCompare(b.title));
  }
  return sorted;
}

export function filterProducts(products, state) {
  const filterState = {
    category: state?.category || '',
    material: state?.material || '',
    price: state?.price || '',
    tag: state?.tag || '',
    sort: SORT_KEYS.has(state?.sort) ? state.sort : 'featured'
  };
  const category = CATEGORY_SLUGS.get(filterState.category);

  return sortProducts(
    products.filter((product) => {
      const productTags = product.tags || [];
      const categoryMatch = !category || product.category === category;
      const tagMatch = !filterState.tag || productTags.some((tag) => slugify(tag) === filterState.tag);
      return categoryMatch && matchesMaterial(product, filterState.material) && matchesPrice(product, filterState.price) && tagMatch;
    }),
    filterState.sort
  );
}

export function normalizeCartQuantity(value, max = 9) {
  const limit = Number.isFinite(Number(max)) ? Math.max(1, Math.floor(Number(max))) : 9;
  const quantity = Number(value);
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(limit, Math.max(1, Math.floor(quantity)));
}

function toPublicCartLine(line, quantity = line?.quantity) {
  return {
    productId: line.productId,
    variantId: line.variantId,
    sku: line.sku,
    title: line.title,
    quantity: normalizeCartQuantity(quantity),
    unitPrice: line.unitPrice,
    currency: line.currency,
    image: line.image,
    selectedOptions: line.selectedOptions || {}
  };
}

export function mergeCartLine(currentLines, nextLine, max = 9) {
  if (!nextLine?.variantId) return Array.isArray(currentLines) ? currentLines.map((line) => toPublicCartLine(line, line.quantity)) : [];

  const lines = Array.isArray(currentLines) ? currentLines.map((line) => toPublicCartLine(line, line.quantity)) : [];
  const incoming = toPublicCartLine(nextLine, nextLine.quantity);
  const existing = lines.find((line) => line.variantId === incoming.variantId);

  if (!existing) return [...lines, incoming];

  return lines.map((line) => {
    if (line.variantId !== incoming.variantId) return line;
    return {
      ...line,
      ...incoming,
      quantity: normalizeCartQuantity(line.quantity + incoming.quantity, max)
    };
  });
}

export function buildCartMutationPayload(product, variantId, quantity, action = 'add') {
  const variant = product.variants.find((item) => item.id === variantId);
  if (!variant) throw new Error(`Unknown variant: ${variantId}`);
  return {
    action,
    productId: product.id,
    variantId: variant.id,
    sku: variant.sku,
    title: product.title,
    quantity,
    unitPrice: variant.price,
    currency: product.currency,
    image: product.image,
    selectedOptions: variant.selectedOptions
  };
}

export function buildWishlistPayload(productId, action) {
  if (!['save', 'remove'].includes(action)) throw new Error(`Unknown wishlist action: ${action}`);
  return { productId, action };
}

export function buildNewsletterPayload(email) {
  return {
    email: String(email || '').trim().toLowerCase(),
    source: 'footer_newsletter'
  };
}

export function validateNewsletterPayload(payload) {
  const email = String(payload?.email || '').trim().toLowerCase();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!valid) {
    return { ok: false, status: 'error', message: 'Enter a valid email address.' };
  }
  return {
    ok: true,
    status: 'success',
    message: 'Signup request accepted. Watch your inbox for KAYVORA updates.',
    payload: buildNewsletterPayload(email)
  };
}
