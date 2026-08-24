export const DEMO_PROFILE_STORAGE_KEY = 'kayvora-demo-profile-v1';
export const DEMO_SESSION_STORAGE_KEY = 'kayvora-demo-session-v1';
export const CHECKOUT_SIMULATION_STORAGE_KEY = 'kayvora-checkout-simulation-v1';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EXPIRY_PATTERN = /^(0[1-9]|1[0-2])\/\d{2}$/;

function clean(value) {
  return String(value || '').trim();
}

function normalizeEmail(value) {
  return clean(value).toLowerCase();
}

function digitsOnly(value) {
  return clean(value).replace(/\D/g, '');
}

function validEmail(value) {
  return EMAIL_PATTERN.test(normalizeEmail(value));
}

export function validateDemoAuthInput(kind, input = {}) {
  const errors = {};
  const email = normalizeEmail(input.email);
  const password = String(input.password || '');

  if (kind === 'register') {
    if (!clean(input.firstName)) errors.firstName = 'Enter your first name.';
    if (!clean(input.lastName)) errors.lastName = 'Enter your last name.';
  }

  if (!validEmail(email)) errors.email = 'Enter a valid email address.';
  if (password.length < 8) errors.password = 'Use at least 8 characters.';

  if (kind === 'register') {
    const confirmPassword = String(input.confirmPassword || '');
    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm the password.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords must match.';
    }
  }

  return { ok: Object.keys(errors).length === 0, errors };
}

export function buildDemoAuthResult(kind, input = {}) {
  const validation = validateDemoAuthInput(kind, input);
  if (!validation.ok) return validation;

  const email = normalizeEmail(input.email);
  const profile = {
    firstName: clean(input.firstName),
    lastName: clean(input.lastName),
    email
  };
  const session = {
    mode: 'customer',
    email,
    label: 'Account session active',
    createdAt: new Date().toISOString()
  };

  if (kind === 'login') {
    delete profile.firstName;
    delete profile.lastName;
  }

  return { ok: true, profile, session };
}

function publicCartLine(line) {
  return {
    productId: line.productId,
    variantId: line.variantId,
    sku: line.sku,
    title: line.title,
    quantity: Math.max(1, Math.floor(Number(line.quantity) || 1)),
    unitPrice: Number(line.unitPrice) || 0,
    currency: line.currency === 'USD' ? 'USD' : 'USD',
    image: line.image,
    selectedOptions: line.selectedOptions || {}
  };
}

export function validateCheckoutSimulationInput(input = {}) {
  const errors = {};
  const cardDigits = digitsOnly(input.cardNumber);

  if (!validEmail(input.email)) errors.email = 'Enter a valid email address.';
  if (!clean(input.firstName)) errors.firstName = 'Enter your first name.';
  if (!clean(input.lastName)) errors.lastName = 'Enter your last name.';
  if (!clean(input.address)) errors.address = 'Enter a shipping address.';
  if (!clean(input.city)) errors.city = 'Enter a city.';
  if (!clean(input.region)) errors.region = 'Enter a state or region.';
  if (!clean(input.postalCode)) errors.postalCode = 'Enter a ZIP or postal code.';
  if (cardDigits.length < 12) errors.cardNumber = 'Enter a card number.';
  if (!EXPIRY_PATTERN.test(clean(input.expiry))) errors.expiry = 'Use MM/YY format.';
  if (!digitsOnly(input.cvc)) errors.cvc = 'Enter a CVC.';
  if (!clean(input.nameOnCard)) errors.nameOnCard = 'Enter the name shown on the card.';
  if (!clean(input.billingZip)) errors.billingZip = 'Enter a billing ZIP or postal code.';

  return { ok: Object.keys(errors).length === 0, errors };
}

function simulationReference(now, suffix) {
  const date = new Date(now);
  const stamp = Number.isNaN(date.getTime())
    ? '00000000'
    : date.toISOString().slice(0, 10).replace(/-/g, '');
  return `SIM-${stamp}-${clean(suffix) || Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function buildCheckoutSimulationReceipt(input = {}, cartLines = [], options = {}) {
  const lines = Array.isArray(cartLines) ? cartLines.map(publicCartLine) : [];
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const cardDigits = digitsOnly(input.cardNumber);

  return {
    status: 'simulation_completed',
    simulationReference: simulationReference(options.now || new Date().toISOString(), options.suffix),
    message: 'Checkout details were received for review.',
    email: normalizeEmail(input.email),
    customerName: [clean(input.firstName), clean(input.lastName)].filter(Boolean).join(' '),
    shippingSummary: [clean(input.city), clean(input.region), clean(input.postalCode)].filter(Boolean).join(', '),
    deliveryMethod: 'Standard delivery',
    cardLast4: cardDigits.slice(-4),
    currency: 'USD',
    itemCount,
    subtotal,
    lines,
    createdAt: options.now || new Date().toISOString()
  };
}
