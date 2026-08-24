export const MAX_VARIANT_QUANTITY = 9;
export const MAX_ORDER_LINE_ITEMS = 30;
export const FREE_SHIPPING_THRESHOLD_CENTS = 7500;
export const STANDARD_SHIPPING_CENTS = 695;

const BLOCKED_INVENTORY_STATUSES = new Set(['out_of_stock', 'review_pending']);

function moneyToCents(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) throw new Error('Catalog price is invalid.');
  return Math.round(amount * 100);
}

function normalizeQuantity(value) {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_VARIANT_QUANTITY) {
    throw new Error(`Variant quantity must be between 1 and ${MAX_VARIANT_QUANTITY}.`);
  }
  return quantity;
}

function validateUsAddress(address = {}) {
  const required = ['firstName', 'lastName', 'address', 'city', 'region', 'postalCode'];
  for (const field of required) {
    if (!String(address[field] || '').trim()) throw new Error(`Shipping ${field} is required.`);
  }
  if (String(address.country || 'US').toUpperCase() !== 'US') {
    throw new Error('Shipping is currently available only within the United States.');
  }
}

function buildCatalogIndex(catalog) {
  const products = new Map();
  for (const product of Array.isArray(catalog) ? catalog : []) {
    products.set(product.id, {
      product,
      variants: new Map((product.variants || []).map((variant) => [variant.id, variant]))
    });
  }
  return products;
}

function authoritativeLines(cartLines, catalog) {
  if (!Array.isArray(cartLines) || cartLines.length === 0) {
    throw new Error('Cart must contain at least one item.');
  }

  const catalogIndex = buildCatalogIndex(catalog);
  const quantities = new Map();
  for (const line of cartLines) {
    const key = `${String(line?.productId || '')}:${String(line?.variantId || '')}`;
    quantities.set(key, (quantities.get(key) || 0) + normalizeQuantity(line?.quantity));
  }
  if (quantities.size > MAX_ORDER_LINE_ITEMS) {
    throw new Error(`An order can contain at most ${MAX_ORDER_LINE_ITEMS} distinct variants.`);
  }

  return [...quantities.entries()].map(([key, quantity]) => {
    if (quantity > MAX_VARIANT_QUANTITY) {
      throw new Error(`Variant quantity must be between 1 and ${MAX_VARIANT_QUANTITY}.`);
    }
    const separator = key.indexOf(':');
    const productId = key.slice(0, separator);
    const variantId = key.slice(separator + 1);
    const entry = catalogIndex.get(productId);
    const variant = entry?.variants.get(variantId);
    if (!entry || !variant) throw new Error('A cart item is no longer available.');
    if (BLOCKED_INVENTORY_STATUSES.has(entry.product.inventoryStatus)) {
      throw new Error(`${entry.product.title} is currently unavailable.`);
    }

    const unitPriceCents = moneyToCents(variant.price);
    return {
      productId: entry.product.id,
      variantId: variant.id,
      sku: String(variant.sku || '').slice(0, 31),
      title: String(entry.product.title || '').slice(0, 127),
      quantity,
      unitPriceCents,
      lineTotalCents: unitPriceCents * quantity,
      currency: 'USD',
      image: entry.product.image,
      selectedOptions: variant.selectedOptions || {}
    };
  });
}

export function buildAuthoritativeCart({
  cartLines,
  catalog
} = {}) {
  const lines = authoritativeLines(cartLines, catalog);
  const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const shippingCents = subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
    ? 0
    : STANDARD_SHIPPING_CENTS;

  return {
    currency: 'USD',
    lines,
    subtotalCents,
    shippingCents
  };
}

export async function buildAuthoritativeQuote({
  cartLines,
  address,
  catalog,
  calculateTax
} = {}) {
  validateUsAddress(address);
  const cart = buildAuthoritativeCart({ cartLines, catalog });
  const { lines, subtotalCents, shippingCents } = cart;

  let taxCents = 0;
  let taxStatus = 'not_configured';
  if (calculateTax) {
    try {
      const tax = await calculateTax({
        address: { ...address, country: 'US' },
        lines,
        subtotalCents,
        shippingCents
      });
      taxCents = Math.max(0, Math.round(Number(tax?.taxCents) || 0));
      taxStatus = 'calculated';
    } catch {
      taxCents = 0;
      taxStatus = 'calculation_failed';
    }
  }

  return {
    currency: cart.currency,
    lines,
    subtotalCents,
    shippingCents,
    taxCents,
    taxStatus,
    totalCents: subtotalCents + shippingCents + taxCents
  };
}
