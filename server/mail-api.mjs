import { createServer } from 'node:http';
import {
  buildBrevoContactEmail,
  buildBrevoNewsletterEmail,
  validateContactPayload
} from '../src/lib/email-relay.mjs';
import { validateNewsletterPayload } from '../src/lib/storefront-commerce.mjs';

const jsonHeaders = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store'
};

function jsonResponse(status, body) {
  return { status, headers: jsonHeaders, body };
}

function readEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

async function defaultSendEmail(email) {
  const apiKey = readEnv('BREVO_API_KEY');
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json'
    },
    body: JSON.stringify(email)
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Brevo send failed: ${response.status} ${body}`);
  }

  return response.json();
}

export async function handleMailApiRequest(request, deps = {}) {
  const method = request.method || 'GET';
  const pathname = request.pathname || '/';
  const sendEmail = deps.sendEmail || defaultSendEmail;
  const recipientEmail = deps.recipientEmail || process.env.SUPPORT_RECIPIENT_EMAIL;
  const senderEmail = deps.senderEmail || process.env.BREVO_SENDER_EMAIL;

  if (method === 'GET' && pathname === '/health') {
    return jsonResponse(200, { ok: true });
  }

  if (method !== 'POST') {
    return jsonResponse(405, { ok: false, message: 'Method not allowed.' });
  }

  if (pathname === '/api/contact') {
    const validation = validateContactPayload(request.body);
    if (!validation.ok) return jsonResponse(400, validation);

    await sendEmail(buildBrevoContactEmail(validation.payload, { recipientEmail, senderEmail }));
    return jsonResponse(202, {
      ok: true,
      status: 'success',
      message: 'Thanks. Customer care received your message.'
    });
  }

  if (pathname === '/api/newsletter') {
    const validation = validateNewsletterPayload(request.body);
    if (!validation.ok) return jsonResponse(400, validation);

    await sendEmail(buildBrevoNewsletterEmail(validation.payload, { recipientEmail, senderEmail }));
    return jsonResponse(202, {
      ok: true,
      status: 'success',
      message: 'Signup request accepted. Watch your inbox for KAYVORA updates.'
    });
  }

  return jsonResponse(404, { ok: false, message: 'Not found.' });
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 64 * 1024) throw new Error('Request body is too large.');
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export function createMailApiServer(deps = {}) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      const body = req.method === 'POST' ? await readJsonBody(req) : {};
      const response = await handleMailApiRequest(
        { method: req.method, pathname: url.pathname, body },
        deps
      );
      res.writeHead(response.status, response.headers);
      res.end(JSON.stringify(response.body));
    } catch (error) {
      res.writeHead(500, jsonHeaders);
      res.end(JSON.stringify({ ok: false, message: 'Mail service is temporarily unavailable.' }));
      console.error(error);
    }
  });
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`) {
  const port = Number(process.env.PORT || 4310);
  createMailApiServer().listen(port, '127.0.0.1', () => {
    console.log(`KAYVORA mail API listening on 127.0.0.1:${port}`);
  });
}
