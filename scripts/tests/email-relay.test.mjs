import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  PUBLIC_SUPPORT_EMAIL,
  buildBrevoContactEmail,
  buildBrevoNewsletterEmail,
  buildContactPayload,
  validateContactPayload
} from '../../src/lib/email-relay.mjs';

const recipient = 'owner@example.com';

test('contact payloads are normalized and validated before relay delivery', () => {
  assert.deepEqual(buildContactPayload({
    name: '  Mira Stone ',
    email: 'MIRA@EXAMPLE.COM ',
    subject: 'Product question',
    message: '  Can you confirm the earring material?  ',
    orderReference: ' OR-1001 '
  }), {
    name: 'Mira Stone',
    email: 'mira@example.com',
    subject: 'Product question',
    message: 'Can you confirm the earring material?',
    orderReference: 'OR-1001',
    source: 'storefront_contact'
  });

  assert.equal(validateContactPayload({ email: 'bad', message: 'Hello there' }).ok, false);
  assert.equal(validateContactPayload({ email: 'mira@example.com', message: 'Too short' }).ok, false);
  assert.equal(validateContactPayload({ email: 'mira@example.com', message: 'I need help choosing earrings.' }).ok, true);
});

test('brevo contact messages use the public support sender and keep the private inbox server-side', () => {
  const payload = buildContactPayload({
    name: 'Mira Stone',
    email: 'mira@example.com',
    subject: 'Shipping help',
    message: 'Can you help with shipping timing to California?'
  });

  const email = buildBrevoContactEmail(payload, { recipientEmail: recipient });
  const serialized = JSON.stringify(email);

  assert.equal(email.sender.email, PUBLIC_SUPPORT_EMAIL);
  assert.deepEqual(email.to, [{ email: recipient }]);
  assert.deepEqual(email.replyTo, { email: 'mira@example.com', name: 'Mira Stone' });
  assert.match(email.subject, /Shipping help/);
  assert.equal(serialized.includes('hotmail.com'), false);
});

test('brevo newsletter notifications are internal and do not expose the private inbox to the subscriber', () => {
  const email = buildBrevoNewsletterEmail(
    { email: 'style@example.com', source: 'footer_newsletter' },
    { recipientEmail: recipient }
  );

  assert.equal(email.sender.email, PUBLIC_SUPPORT_EMAIL);
  assert.deepEqual(email.to, [{ email: recipient }]);
  assert.equal(email.replyTo.email, PUBLIC_SUPPORT_EMAIL);
  assert.match(email.htmlContent, /style@example.com/);
});
