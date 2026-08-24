import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMailApiRequest } from '../../server/mail-api.mjs';

test('mail API rejects invalid contact payloads without sending email', async () => {
  const sent = [];
  const response = await handleMailApiRequest(
    {
      method: 'POST',
      pathname: '/api/contact',
      body: { email: 'bad', message: 'short' }
    },
    {
      recipientEmail: 'owner@example.com',
      sendEmail: async (email) => sent.push(email)
    }
  );

  assert.equal(response.status, 400);
  assert.equal(response.body.ok, false);
  assert.equal(sent.length, 0);
});

test('mail API relays contact messages through Brevo without exposing the private recipient', async () => {
  const sent = [];
  const response = await handleMailApiRequest(
    {
      method: 'POST',
      pathname: '/api/contact',
      body: {
        name: 'Mira Stone',
        email: 'mira@example.com',
        subject: 'Product question',
        message: 'Can you confirm whether these earrings are suitable for daily wear?'
      }
    },
    {
      recipientEmail: 'owner@example.com',
      sendEmail: async (email) => sent.push(email)
    }
  );

  assert.equal(response.status, 202);
  assert.equal(response.body.ok, true);
  assert.equal(JSON.stringify(response.body).includes('owner@example.com'), false);
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0].to, [{ email: 'owner@example.com' }]);
  assert.deepEqual(sent[0].replyTo, { email: 'mira@example.com', name: 'Mira Stone' });
});

test('mail API relays newsletter signups to the private recipient', async () => {
  const sent = [];
  const response = await handleMailApiRequest(
    {
      method: 'POST',
      pathname: '/api/newsletter',
      body: { email: 'style@example.com', source: 'footer_newsletter' }
    },
    {
      recipientEmail: 'owner@example.com',
      sendEmail: async (email) => sent.push(email)
    }
  );

  assert.equal(response.status, 202);
  assert.equal(response.body.ok, true);
  assert.equal(sent.length, 1);
  assert.match(sent[0].subject, /newsletter/i);
});
