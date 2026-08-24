import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { createCommerceApi } from './commerce/api.mjs';
import { createAuthorizeNetClient } from './commerce/authorize-net.mjs';
import {
  createPostgresOrderRepository,
  createPostgresPool
} from './commerce/order-repository.mjs';
import {
  createTaxJarClient,
  isTaxJarEnabled
} from './commerce/taxjar.mjs';
import {
  createCommerceEmailSender,
  sendOrderConfirmationEmail,
  sendStripeOrderEmails,
  sendTaxFailureAlert
} from './commerce/email.mjs';
import { createStripeCheckoutClient } from './commerce/stripe-checkout.mjs';

const MAX_BODY_BYTES = 64 * 1024;

export function validateRequestOrigin(origin, allowedOrigins) {
  try {
    return allowedOrigins.has(new URL(String(origin || '')).origin);
  } catch {
    return false;
  }
}

export function createSlidingWindowRateLimiter({
  limit,
  windowMs,
  now = Date.now
}) {
  const buckets = new Map();
  return function allow(key) {
    const timestamp = now();
    const cutoff = timestamp - windowMs;
    const recent = (buckets.get(key) || []).filter((entry) => entry > cutoff);
    if (recent.length >= limit) {
      buckets.set(key, recent);
      return false;
    }
    recent.push(timestamp);
    buckets.set(key, recent);
    return true;
  };
}

function env(name, fallback = '') {
  return String(process.env[name] || fallback).trim();
}

function requestIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || req.socket.remoteAddress || '';
}

async function readRawBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error('Request body is too large.');
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function writeResponse(res, result) {
  res.writeHead(result.status, {
    ...result.headers,
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer'
  });
  res.end(JSON.stringify(result.body));
}

async function loadCommerceCatalog() {
  const target = new URL('../data/storefront/commerce-catalog.json', import.meta.url);
  return JSON.parse(await readFile(target, 'utf8'));
}

export async function buildCommerceRuntime() {
  const databaseUrl = env('DATABASE_URL');
  const databaseCaFile = env('DATABASE_CA_FILE');
  const databaseCa = databaseCaFile
    ? await readFile(databaseCaFile, 'utf8')
    : '';
  const pool = createPostgresPool({
    connectionString: databaseUrl,
    ssl: env('DATABASE_SSL', process.env.NODE_ENV === 'production' ? 'true' : 'false') === 'true',
    sslCa: databaseCa
  });
  const repository = createPostgresOrderRepository({ pool, randomUUID });
  const environment = env('AUTHORIZENET_ENV', 'sandbox') === 'production'
    ? 'production'
    : 'sandbox';
  const apiLoginId = env('AUTHORIZENET_API_LOGIN_ID');
  const transactionKey = env('AUTHORIZENET_TRANSACTION_KEY');
  const clientKey = env('AUTHORIZENET_PUBLIC_CLIENT_KEY');
  const signatureKey = env('AUTHORIZENET_SIGNATURE_KEY');
  const sendEmail = createCommerceEmailSender({
    apiKey: env('BREVO_API_KEY'),
    senderEmail: env('BREVO_SENDER_EMAIL'),
    supportEmail: env('SUPPORT_RECIPIENT_EMAIL')
  });
  const catalog = await loadCommerceCatalog();
  const checkoutProvider = env('CHECKOUT_PROVIDER', env('STRIPE_SECRET_KEY') ? 'stripe' : 'authorizenet').toLowerCase();
  const stripeSecretKey = env('STRIPE_SECRET_KEY');
  const stripePublishableKey = env('STRIPE_PUBLISHABLE_KEY');
  const siteUrl = env('SITE_URL', 'https://orscmakeyon.com').replace(/\/$/, '');
  const stripeCheckout = createStripeCheckoutClient({
    secretKey: stripeSecretKey,
    publishableKey: stripePublishableKey,
    siteUrl,
    automaticTaxEnabled: env('STRIPE_AUTOMATIC_TAX_ENABLED', 'true').toLowerCase() === 'true',
    uiMode: env('STRIPE_CHECKOUT_UI_MODE', 'embedded_page')
  });
  const taxJarEnvironment = env('TAXJAR_ENV', 'disabled').toLowerCase();
  const taxJarApiToken = env('TAXJAR_API_TOKEN');
  const calculateTax = isTaxJarEnabled({
    environment: taxJarEnvironment,
    apiToken: taxJarApiToken
  })
    ? createTaxJarClient({
        apiToken: taxJarApiToken,
        environment: taxJarEnvironment,
        origin: {
          country: 'US',
          zip: env('TAX_ORIGIN_ZIP'),
          state: env('TAX_ORIGIN_STATE'),
          city: env('TAX_ORIGIN_CITY'),
          street: env('TAX_ORIGIN_STREET')
        }
      })
    : undefined;

  const api = createCommerceApi({
    catalog,
    repository,
    calculateTax,
    chargePayment: createAuthorizeNetClient({
      environment,
      apiLoginId,
      transactionKey
    }),
    stripeCheckout,
    sendOrderConfirmation: (order) => sendOrderConfirmationEmail(sendEmail, order),
    sendStripeOrderNotification: (order) => sendStripeOrderEmails(sendEmail, order),
    sendTaxAlert: (order) => sendTaxFailureAlert(sendEmail, order),
    randomUUID,
    config: {
      provider: checkoutProvider === 'stripe' ? 'stripe' : 'authorizenet',
      environment,
      apiLoginId,
      clientKey,
      signatureKey,
      stripeMode: stripeSecretKey.startsWith('sk_live_') ? 'live' : 'test',
      stripeAutomaticTaxEnabled: env('STRIPE_AUTOMATIC_TAX_ENABLED', 'true').toLowerCase() === 'true',
      checkoutEnabled: env('CHECKOUT_ENABLED', 'true').toLowerCase() === 'true',
      serverConfigured: Boolean(transactionKey && signatureKey)
    }
  });

  return { api, repository };
}

export function createCommerceHttpServer({
  api,
  allowedOrigins = new Set(['https://orscmakeyon.com', 'https://www.orscmakeyon.com'])
}) {
  const allowCheckoutRequest = createSlidingWindowRateLimiter({
    limit: 20,
    windowMs: 10 * 60 * 1000
  });

  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      const method = req.method || 'GET';
      const isWebhook = method === 'POST' && url.pathname === '/api/webhooks/authorize-net';
      const isBrowserMutation = method === 'POST' && !isWebhook;
      if (isBrowserMutation && !validateRequestOrigin(req.headers.origin, allowedOrigins)) {
        writeResponse(res, {
          status: 403,
          headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
          body: { ok: false, message: 'Request origin is not allowed.' }
        });
        return;
      }

      const ip = requestIp(req);
      if (
        method === 'POST'
        && url.pathname.startsWith('/api/checkout/')
        && !allowCheckoutRequest(ip)
      ) {
        writeResponse(res, {
          status: 429,
          headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
            'retry-after': '600'
          },
          body: { ok: false, message: 'Too many checkout requests. Please wait and try again.' }
        });
        return;
      }

      const rawBody = method === 'POST' ? await readRawBody(req) : Buffer.alloc(0);
      let body = {};
      if (rawBody.length && !isWebhook) {
        try {
          body = JSON.parse(rawBody.toString('utf8'));
        } catch {
          writeResponse(res, {
            status: 400,
            headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
            body: { ok: false, message: 'Request body must be valid JSON.' }
          });
          return;
        }
      }

      const result = await api.handle({
        method,
        pathname: url.pathname,
        searchParams: url.searchParams,
        headers: req.headers,
        body,
        rawBody,
        ip
      });
      writeResponse(res, result);
    } catch (error) {
      const status = Number(error?.status) || 500;
      writeResponse(res, {
        status,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
        body: {
          ok: false,
          message: status === 413
            ? 'Request body is too large.'
            : 'Commerce service is temporarily unavailable.'
        }
      });
      console.error('Commerce request failed:', error instanceof Error ? error.message : 'unknown error');
    }
  });
}

async function main() {
  const { api, repository } = await buildCommerceRuntime();
  const allowedOrigins = new Set(
    env('STOREFRONT_ORIGINS', 'https://orscmakeyon.com,https://www.orscmakeyon.com')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean)
  );
  const server = createCommerceHttpServer({ api, allowedOrigins });
  const port = Number(env('PORT', '4320'));
  server.listen(port, '127.0.0.1', () => {
    console.log(`KAYVORA commerce API listening on 127.0.0.1:${port}`);
  });
  const shutdown = () => {
    server.close(async () => {
      await repository.close();
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error('Commerce service startup failed:', error instanceof Error ? error.message : 'unknown error');
    process.exitCode = 1;
  });
}
