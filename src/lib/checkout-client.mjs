const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ZIP_PATTERN = /^\d{5}(?:-\d{4})?$/;

function clean(value) {
  return String(value || '').trim();
}

export function validateCheckoutContact(input = {}) {
  const errors = {};
  if (!EMAIL_PATTERN.test(clean(input.email).toLowerCase())) errors.email = 'Enter a valid email address.';
  if (!clean(input.firstName)) errors.firstName = 'Enter your first name.';
  if (!clean(input.lastName)) errors.lastName = 'Enter your last name.';
  if (!clean(input.address)) errors.address = 'Enter a street address.';
  if (!clean(input.city)) errors.city = 'Enter a city.';
  if (!clean(input.region)) errors.region = 'Enter a state.';
  if (!ZIP_PATTERN.test(clean(input.postalCode))) errors.postalCode = 'Enter a valid US ZIP code.';
  return { ok: Object.keys(errors).length === 0, errors };
}

export function buildQuotePayload(input = {}, cartLines = []) {
  return {
    email: clean(input.email).toLowerCase(),
    shippingAddress: {
      firstName: clean(input.firstName),
      lastName: clean(input.lastName),
      address: clean(input.address),
      city: clean(input.city),
      region: clean(input.region),
      postalCode: clean(input.postalCode),
      country: 'US'
    },
    lines: (Array.isArray(cartLines) ? cartLines : []).map((line) => ({
      productId: clean(line.productId),
      variantId: clean(line.variantId),
      quantity: Number(line.quantity)
    }))
  };
}
