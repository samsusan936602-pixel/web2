import Stripe from 'stripe';
import { buildAuthoritativeCart } from './pricing.mjs';

const SITE_URL = 'https://orscmakeyon.com';

function centsToDollars(cents) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(Number(cents) / 100);
}

function cleanMetadata(value, max = 500) {
  return String(value || '').slice(0, max);
}

function lineDescription(line) {
  const options = Object.entries(line.selectedOptions || {})
    .map(([name, value]) => `${name}: ${value}`)
    .join(', ');
  return options || line.sku || 'KAYVORA jewelry selection';
}

function imageUrl(siteUrl, image) {
  if (!image) return undefined;
  try {
    return new URL(image, siteUrl).toString();
  } catch {
    return undefined;
  }
}

function shippingOption(cart) {
  if (cart.shippingCents === 0) {
    return {
      shipping_rate_data: {
        type: 'fixed_amount',
        fixed_amount: { amount: 0, currency: 'usd' },
        display_name: 'Standard US shipping',
        delivery_estimate: {
          minimum: { unit: 'business_day', value: 4 },
          maximum: { unit: 'business_day', value: 8 }
        }
      }
    };
  }

  return {
    shipping_rate_data: {
      type: 'fixed_amount',
      fixed_amount: { amount: cart.shippingCents, currency: 'usd' },
      display_name: 'Standard US shipping',
      delivery_estimate: {
        minimum: { unit: 'business_day', value: 4 },
        maximum: { unit: 'business_day', value: 8 }
      }
    }
  };
}

function checkoutParams({
  cart,
  publicToken,
  orderNumber,
  siteUrl,
  automaticTaxEnabled,
  uiMode
}) {
  return {
    mode: 'payment',
    ui_mode: uiMode,
    payment_method_types: ['card'],
    adaptive_pricing: {
      enabled: false
    },
    line_items: cart.lines.map((line) => ({
      quantity: line.quantity,
      price_data: {
        currency: 'usd',
        unit_amount: line.unitPriceCents,
        tax_behavior: 'exclusive',
        product_data: {
          name: line.title,
          description: lineDescription(line),
          images: [imageUrl(siteUrl, line.image)].filter(Boolean),
          metadata: {
            product_id: cleanMetadata(line.productId, 100),
            variant_id: cleanMetadata(line.variantId, 100),
            sku: cleanMetadata(line.sku, 100)
          }
        }
      }
    })),
    shipping_address_collection: {
      allowed_countries: ['US']
    },
    billing_address_collection: 'auto',
    phone_number_collection: {
      enabled: true
    },
    automatic_tax: {
      enabled: automaticTaxEnabled
    },
    shipping_options: [shippingOption(cart)],
    customer_creation: 'always',
    submit_type: 'pay',
    client_reference_id: publicToken,
    metadata: {
      public_token: publicToken,
      order_number: orderNumber,
      storefront: 'KAYVORA'
    },
    payment_intent_data: {
      description: `KAYVORA order ${orderNumber}`,
      metadata: {
        public_token: publicToken,
        order_number: orderNumber,
        storefront: 'KAYVORA'
      }
    },
    return_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`
  };
}

function stripeAmount(value) {
  return Math.max(0, Math.round(Number(value) || 0));
}

function paymentIntentId(session) {
  const intent = session.payment_intent;
  if (!intent) return '';
  return typeof intent === 'string' ? intent : intent.id || '';
}

function customerEmail(session) {
  return String(session.customer_details?.email || session.customer_email || '').trim().toLowerCase();
}

function addressFromSession(session) {
  const details = session.customer_details || {};
  const shipping = session.shipping_details || {};
  return {
    name: shipping.name || details.name || '',
    email: customerEmail(session),
    phone: details.phone || shipping.phone || '',
    address: shipping.address || details.address || {}
  };
}

export function stripeSessionToPublicOrder(session, lineItems = []) {
  const publicToken = String(session.metadata?.public_token || session.client_reference_id || '');
  const orderNumber = String(session.metadata?.order_number || session.id || '');
  const shippingCents = stripeAmount(session.shipping_cost?.amount_total);
  const taxCents = stripeAmount(session.total_details?.amount_tax);
  const subtotalCents = stripeAmount(session.amount_subtotal);
  const totalCents = stripeAmount(session.amount_total);

  return {
    publicToken,
    orderNumber,
    status: session.status === 'complete' && session.payment_status === 'paid'
      ? 'paid'
      : session.status === 'open'
        ? 'payment_processing'
        : 'payment_error',
    currency: 'USD',
    lines: lineItems.map((item) => ({
      title: item.description || item.price?.product?.name || 'KAYVORA jewelry',
      quantity: Number(item.quantity) || 1,
      lineTotalCents: stripeAmount(item.amount_total)
    })),
    subtotalCents,
    shippingCents,
    taxCents,
    taxStatus: session.automatic_tax?.enabled ? 'stripe_automatic_tax' : 'not_configured',
    totalCents,
    payment: {
      accountType: 'Stripe',
      accountLast4: '',
      message: session.payment_status === 'paid'
        ? 'Payment approved.'
        : 'Payment is not complete yet.'
    },
    customer: addressFromSession(session)
  };
}

export function createStripeCheckoutClient({
  secretKey,
  publishableKey,
  siteUrl = SITE_URL,
  automaticTaxEnabled = true,
  uiMode = 'embedded_page'
} = {}) {
  const stripe = secretKey
    ? new Stripe(secretKey, {
        apiVersion: '2026-02-25.clover',
        appInfo: {
          name: 'KAYVORA Storefront',
          version: '0.1.0'
        }
      })
    : null;

  async function createSession({
    cartLines,
    catalog,
    publicToken,
    orderNumber
  }) {
    if (!stripe || !publishableKey) {
      throw new Error('Stripe checkout is not configured.');
    }
    const cart = buildAuthoritativeCart({ cartLines, catalog });
    const params = checkoutParams({
      cart,
      publicToken,
      orderNumber,
      siteUrl,
      automaticTaxEnabled,
      uiMode
    });

    try {
      const session = await stripe.checkout.sessions.create(params);
      return { session, cart };
    } catch (error) {
      if (
        uiMode === 'embedded_page'
        && error?.type === 'StripeInvalidRequestError'
        && /ui_mode/i.test(String(error?.message || ''))
      ) {
        const fallback = await stripe.checkout.sessions.create({
          ...params,
          ui_mode: 'embedded'
        });
        return { session: fallback, cart };
      }
      throw error;
    }
  }

  async function retrieveSession(sessionId) {
    if (!stripe) throw new Error('Stripe checkout is not configured.');
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['payment_intent']
    });
    const lineItems = await stripe.checkout.sessions.listLineItems(sessionId, {
      limit: 100
    });
    return { session, lineItems: lineItems.data };
  }

  return {
    enabled: Boolean(stripe && publishableKey),
    publishableKey,
    createSession,
    retrieveSession,
    paymentIntentId,
    customerEmail,
    centsToDollars
  };
}
