import { verifyAuthorizeNetSignature } from './authorize-net.mjs';
import { buildAuthoritativeQuote } from './pricing.mjs';
import { stripeSessionToPublicOrder } from './stripe-checkout.mjs';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TERMINAL_SUCCESS_STATUSES = new Set(['paid', 'payment_review']);

function response(status, body) {
  return {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    },
    body
  };
}

function publicOrder(order) {
  if (!order) return null;
  const result = {
    publicToken: order.publicToken,
    orderNumber: order.orderNumber,
    status: order.status,
    currency: order.currency,
    lines: order.lines,
    subtotalCents: order.subtotalCents,
    shippingCents: order.shippingCents,
    taxCents: order.taxCents,
    taxStatus: order.taxStatus,
    totalCents: order.totalCents,
    expiresAt: order.expiresAt,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt
  };
  if (order.payment) {
    result.payment = {
      accountType: order.payment.accountType,
      accountLast4: order.payment.accountLast4,
      message: order.payment.message
    };
  }
  return result;
}

function webhookStatus(eventType) {
  if (eventType === 'net.authorize.payment.refund.created') return 'refunded';
  if (eventType === 'net.authorize.payment.void.created') return 'voided';
  if (eventType === 'net.authorize.payment.fraud.held') return 'payment_review';
  if (eventType === 'net.authorize.payment.fraud.declined') return 'payment_declined';
  if (/chargeback|dispute/i.test(eventType)) return 'chargeback';
  return '';
}

function acceptUiScript(environment) {
  return environment === 'production'
    ? 'https://js.authorize.net/v3/AcceptUI.js'
    : 'https://jstest.authorize.net/v3/AcceptUI.js';
}

function cleanEmail(value) {
  const email = String(value || '').trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) throw new Error('Enter a valid email address.');
  return email;
}

function orderNumber(publicToken, now) {
  const date = new Date(now).toISOString().slice(0, 10).replace(/-/g, '');
  return `KV-${date}-${publicToken.replace(/-/g, '').slice(-6).toUpperCase()}`;
}

function cleanSessionId(value) {
  const sessionId = String(value || '').trim();
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
    throw new Error('Checkout session is invalid.');
  }
  return sessionId;
}

export function createCommerceApi({
  catalog,
  repository,
  calculateTax,
  chargePayment,
  stripeCheckout,
  sendOrderConfirmation = async () => {},
  sendStripeOrderNotification = async () => {},
  sendTaxAlert = async () => {},
  now = () => new Date(),
  randomUUID,
  config = {}
}) {
  if (!repository) throw new Error('Order repository is required.');
  if (!randomUUID) throw new Error('UUID generator is required.');
  const checkoutEnabled = config.checkoutEnabled !== false;
  const provider = config.provider === 'stripe' ? 'stripe' : 'authorizenet';

  async function createQuote(request) {
    const email = cleanEmail(request.body?.email);
    const shippingAddress = request.body?.shippingAddress || {};
    const quote = await buildAuthoritativeQuote({
      cartLines: request.body?.lines,
      address: shippingAddress,
      catalog,
      calculateTax
    });
    const createdAt = now().toISOString();
    const publicToken = randomUUID();
    const order = await repository.createQuote({
      id: randomUUID(),
      publicToken,
      orderNumber: orderNumber(publicToken, createdAt),
      status: 'quote_created',
      email,
      address: { ...shippingAddress, country: 'US' },
      customerIp: String(request.ip || '').slice(0, 39),
      ...quote,
      expiresAt: new Date(new Date(createdAt).getTime() + 10 * 60 * 1000).toISOString(),
      createdAt,
      updatedAt: createdAt
    });

    if (order.taxStatus === 'calculation_failed') {
      await sendTaxAlert(order).catch(() => {});
    }
    return response(201, { ok: true, order: publicOrder(order) });
  }

  async function createStripeSession(request) {
    if (!stripeCheckout?.enabled) {
      return response(503, {
        ok: false,
        code: 'checkout_unavailable',
        message: 'Stripe checkout is not configured.'
      });
    }
    const createdAt = now().toISOString();
    const publicToken = randomUUID();
    const generatedOrderNumber = orderNumber(publicToken, createdAt);
    const { session, cart } = await stripeCheckout.createSession({
      cartLines: request.body?.lines,
      catalog,
      publicToken,
      orderNumber: generatedOrderNumber
    });
    await repository.createQuote({
      id: randomUUID(),
      publicToken,
      orderNumber: generatedOrderNumber,
      status: 'payment_processing',
      email: `stripe-pending-${publicToken}@kayvora.local`,
      address: { provider: 'stripe_embedded_checkout', country: 'US' },
      customerIp: String(request.ip || '').slice(0, 39),
      ...cart,
      taxCents: 0,
      taxStatus: config.stripeAutomaticTaxEnabled === false ? 'not_configured' : 'stripe_automatic_tax',
      totalCents: cart.subtotalCents + cart.shippingCents,
      expiresAt: new Date(new Date(createdAt).getTime() + 24 * 60 * 60 * 1000).toISOString(),
      createdAt,
      updatedAt: createdAt
    });

    return response(200, {
      ok: true,
      provider: 'stripe',
      clientSecret: session.client_secret,
      sessionId: session.id,
      order: {
        publicToken,
        orderNumber: generatedOrderNumber,
        currency: 'USD',
        lines: cart.lines,
        subtotalCents: cart.subtotalCents,
        shippingCents: cart.shippingCents,
        taxCents: 0,
        taxStatus: config.stripeAutomaticTaxEnabled === false ? 'not_configured' : 'stripe_automatic_tax',
        totalCents: cart.subtotalCents + cart.shippingCents
      }
    });
  }

  async function stripeSessionStatus(request) {
    if (!stripeCheckout?.enabled) {
      return response(503, {
        ok: false,
        code: 'checkout_unavailable',
        message: 'Stripe checkout is not configured.'
      });
    }
    const sessionId = cleanSessionId(request.searchParams?.get('session_id'));
    const { session, lineItems } = await stripeCheckout.retrieveSession(sessionId);
    const order = stripeSessionToPublicOrder(session, lineItems);

    if (order.status === 'paid' && order.publicToken) {
      const idempotencyKey = `stripe:${session.id}`;
      const transactionId = stripeCheckout.paymentIntentId(session) || session.id;
      await repository.completePayment({
        publicToken: order.publicToken,
        idempotencyKey,
        result: {
          status: 'paid',
          responseCode: session.payment_status,
          transactionId,
          authCode: '',
          accountType: 'Stripe',
          accountLast4: '',
          message: 'Payment approved.'
        },
        now: now().toISOString()
      }).catch(() => {});

      const event = await repository.applyWebhook({
        notificationId: `stripe-notify-${session.id}`,
        eventType: 'stripe.checkout.session.completed',
        transactionId,
        status: '',
        now: now().toISOString()
      }).catch(() => ({ duplicate: true }));
      if (!event.duplicate) {
        await sendStripeOrderNotification(order).catch(() => {});
      }
    }

    return response(200, { ok: true, provider: 'stripe', order });
  }

  async function pay(request) {
    const publicToken = String(request.body?.publicToken || '');
    const idempotencyKey = String(request.body?.idempotencyKey || '').trim();
    const opaqueData = request.body?.opaqueData;
    if (!publicToken || idempotencyKey.length < 8 || idempotencyKey.length > 100) {
      return response(400, { ok: false, message: 'Payment request is invalid.' });
    }
    if (
      opaqueData?.dataDescriptor !== 'COMMON.ACCEPT.INAPP.PAYMENT'
      || !String(opaqueData?.dataValue || '')
    ) {
      return response(400, { ok: false, message: 'Secure payment data is invalid or expired.' });
    }

    const timestamp = now().toISOString();
    const claim = await repository.claimPayment({
      publicToken,
      idempotencyKey,
      now: timestamp
    });
    if (claim.kind === 'not_found') return response(404, { ok: false, message: 'Order not found.' });
    if (claim.kind === 'expired') return response(409, { ok: false, message: 'Checkout quote expired. Review the order again.' });
    if (claim.kind === 'processing') return response(202, { ok: true, order: publicOrder(claim.order) });
    if (claim.kind === 'existing') return response(200, { ok: true, order: publicOrder(claim.order) });

    let result;
    try {
      result = await chargePayment({
        order: claim.order,
        opaqueData,
        customerIp: request.ip
      });
    } catch {
      result = {
        status: 'payment_error',
        responseCode: '',
        transactionId: '',
        authCode: '',
        accountType: '',
        accountLast4: '',
        message: 'Payment service is temporarily unavailable.'
      };
    }

    const completed = await repository.completePayment({
      publicToken,
      idempotencyKey,
      result,
      now: now().toISOString()
    });
    if (result.status === 'paid') {
      await sendOrderConfirmation(completed).catch(() => {});
    }
    const status = result.status === 'paid'
      ? 200
      : result.status === 'payment_review'
        ? 202
        : result.status === 'payment_declined'
          ? 402
          : 502;
    return response(status, {
      ok: TERMINAL_SUCCESS_STATUSES.has(result.status),
      order: publicOrder(completed)
    });
  }

  async function webhook(request) {
    const signatureHeader = request.headers?.['x-anet-signature']
      || request.headers?.['X-ANET-Signature'];
    if (!verifyAuthorizeNetSignature({
      rawBody: request.rawBody,
      signatureHeader,
      signatureKey: config.signatureKey
    })) {
      return response(401, { ok: false });
    }

    let event;
    try {
      event = JSON.parse(Buffer.from(request.rawBody).toString('utf8'));
    } catch {
      return response(400, { ok: false });
    }
    if (!event.notificationId || !event.eventType) return response(400, { ok: false });

    await repository.applyWebhook({
      notificationId: String(event.notificationId),
      eventType: String(event.eventType),
      transactionId: String(event.payload?.id || ''),
      status: webhookStatus(String(event.eventType)),
      now: now().toISOString()
    });
    return response(200, { ok: true });
  }

  return {
    async handle(request) {
      try {
        if (request.method === 'GET' && request.pathname === '/health') {
          return response(200, { ok: true });
        }
        if (request.method === 'GET' && request.pathname === '/api/checkout/config') {
          const stripeEnabled = Boolean(checkoutEnabled && stripeCheckout?.enabled);
          const enabled = provider === 'stripe'
            ? stripeEnabled
            : Boolean(
                checkoutEnabled
                && config.apiLoginId
                && config.clientKey
                && config.serverConfigured !== false
              );
          return response(200, {
            ok: true,
            provider,
            enabled,
            environment: provider === 'stripe'
              ? (config.stripeMode === 'live' ? 'production' : 'sandbox')
              : (config.environment === 'production' ? 'production' : 'sandbox'),
            publishableKey: provider === 'stripe' && enabled ? stripeCheckout.publishableKey : '',
            apiLoginId: provider === 'authorizenet' && enabled ? config.apiLoginId : '',
            clientKey: provider === 'authorizenet' && enabled ? config.clientKey : '',
            acceptUiScript: acceptUiScript(config.environment)
          });
        }
        if (request.method === 'POST' && request.pathname === '/api/checkout/session') {
          if (!checkoutEnabled) {
            return response(503, {
              ok: false,
              code: 'checkout_unavailable',
              message: 'Checkout is temporarily unavailable.'
            });
          }
          return await createStripeSession(request);
        }
        if (request.method === 'GET' && request.pathname === '/api/checkout/session-status') {
          return await stripeSessionStatus(request);
        }
        if (request.method === 'POST' && request.pathname === '/api/checkout/quote') {
          if (!checkoutEnabled) {
            return response(503, {
              ok: false,
              code: 'checkout_unavailable',
              message: 'Checkout is temporarily unavailable.'
            });
          }
          return await createQuote(request);
        }
        if (request.method === 'POST' && request.pathname === '/api/checkout/pay') {
          if (!checkoutEnabled) {
            return response(503, {
              ok: false,
              code: 'checkout_unavailable',
              message: 'Checkout is temporarily unavailable.'
            });
          }
          return await pay(request);
        }
        if (request.method === 'POST' && request.pathname === '/api/webhooks/authorize-net') {
          return await webhook(request);
        }
        if (request.method === 'GET' && request.pathname.startsWith('/api/orders/')) {
          const token = decodeURIComponent(request.pathname.slice('/api/orders/'.length));
          const order = await repository.getByPublicToken(token);
          if (!order) return response(404, { ok: false, message: 'Order not found.' });
          return response(200, { ok: true, order: publicOrder(order) });
        }
        return response(404, { ok: false, message: 'Not found.' });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Request failed.';
        return response(400, { ok: false, message });
      }
    }
  };
}
