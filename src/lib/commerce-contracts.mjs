export const COMMERCE_ACTION_STATUS = 'action_required';

export const COMMERCE_ENDPOINTS = {
  login: { method: 'POST', path: '/api/auth/login' },
  register: { method: 'POST', path: '/api/auth/register' },
  session: { method: 'GET', path: '/api/auth/session' },
  checkoutConfig: { method: 'GET', path: '/api/checkout/config' },
  checkoutQuote: { method: 'POST', path: '/api/checkout/session' },
  checkoutPay: { method: 'GET', path: '/api/checkout/session-status' },
  order: { method: 'GET', path: '/api/orders/:publicToken' },
  authorizeNetWebhook: { method: 'POST', path: '/api/webhooks/authorize-net' },
  account: { method: 'GET', path: '/api/account' },
  accountOrders: { method: 'GET', path: '/api/account/orders' }
};

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function actionRequired(endpointKey, message, extra = {}) {
  const endpoint = COMMERCE_ENDPOINTS[endpointKey];
  return {
    status: COMMERCE_ACTION_STATUS,
    endpoint: endpoint.path,
    method: endpoint.method,
    message,
    ...extra
  };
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

export function buildAuthContract(kind, input = {}) {
  if (kind === 'register') {
    return actionRequired('register', 'Registration requires secure account verification.', {
      payload: {
        email: normalizeEmail(input.email),
        firstName: String(input.firstName || '').trim(),
        lastName: String(input.lastName || '').trim(),
        marketingOptIn: Boolean(input.marketingOptIn),
        passwordRequired: true,
        source: 'register_page'
      }
    });
  }

  return actionRequired('login', 'Login requires secure account verification.', {
    payload: {
      email: normalizeEmail(input.email),
      passwordRequired: true,
      source: 'login_page'
    }
  });
}

export function buildSessionContract() {
  return actionRequired('session', 'Customer session lookup requires secure account verification.', {
    account: null
  });
}

export function buildCheckoutDraft(cartLines = []) {
  const lines = Array.isArray(cartLines) ? cartLines.map(publicCartLine) : [];
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  return actionRequired('checkoutQuote', 'Shipping and payment totals are confirmed by the commerce service.', {
    canSubmit: true,
    currency: 'USD',
    lines,
    itemCount,
    subtotal
  });
}

export function buildCheckoutSubmissionContract() {
  return actionRequired('checkoutPay', 'Payment status is confirmed from the Stripe Checkout Session.', {
    canSubmit: true
  });
}

export function buildOrderLookupContract(reference = '') {
  return actionRequired('order', 'Order lookup requires a valid order reference.', {
    lookupReference: String(reference || '').trim(),
    record: null
  });
}

export function buildAccountContract() {
  return actionRequired('account', 'Account center requires customer authentication.', {
    account: null
  });
}

export function buildOrderHistoryContract() {
  return actionRequired('accountOrders', 'Order history appears after a purchase is associated with the account.', {
    orders: []
  });
}
