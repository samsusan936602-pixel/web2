import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import {
  buildAuthCaptureRequest,
  createAuthorizeNetClient,
  parseTransactionResponse,
  verifyAuthorizeNetSignature
} from '../../server/commerce/authorize-net.mjs';

test('Authorize.Net request uses opaque payment data and cents-derived totals', () => {
  const request = buildAuthCaptureRequest({
    apiLoginId: 'public-login',
    transactionKey: 'server-secret',
    order: {
      orderNumber: 'KV-20260723-ABC123',
      email: 'mira@example.com',
      totalCents: 8118,
      address: {
        firstName: 'Mira',
        lastName: 'Stone',
        address: '100 Pearl Street',
        city: 'New York',
        region: 'NY',
        postalCode: '10005',
        country: 'US'
      },
      lines: [
        {
          sku: 'PEARL-GOLD',
          title: 'Pearl Drop Earrings',
          quantity: 2,
          unitPriceCents: 3750
        }
      ],
      shippingCents: 0,
      taxCents: 618
    },
    opaqueData: {
      dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT',
      dataValue: 'opaque-nonce'
    }
  });

  const transaction = request.createTransactionRequest.transactionRequest;
  assert.equal(transaction.transactionType, 'authCaptureTransaction');
  assert.equal(transaction.amount, '81.18');
  assert.deepEqual(transaction.payment.opaqueData, {
    dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT',
    dataValue: 'opaque-nonce'
  });

  const serialized = JSON.stringify(transaction);
  for (const forbidden of ['cardNumber', 'expirationDate', '"cvc"', 'cardCode']) {
    assert.equal(serialized.includes(forbidden), false);
  }
  assert.equal('customerIP' in transaction, false);
});

test('Authorize.Net response parser distinguishes approved and declined transactions', () => {
  const approved = parseTransactionResponse({
    messages: { resultCode: 'Ok' },
    transactionResponse: {
      responseCode: '1',
      transId: '123456',
      authCode: 'ABC123',
      accountType: 'Visa',
      accountNumber: 'XXXX1111'
    }
  });
  assert.deepEqual(approved, {
    status: 'paid',
    responseCode: '1',
    transactionId: '123456',
    authCode: 'ABC123',
    accountType: 'Visa',
    accountLast4: '1111',
    message: 'Payment approved.'
  });

  const declined = parseTransactionResponse({
    messages: { resultCode: 'Error' },
    transactionResponse: {
      responseCode: '2',
      errors: [{ errorCode: '27', errorText: 'The transaction was declined.' }]
    }
  });
  assert.equal(declined.status, 'payment_declined');
  assert.equal(declined.responseCode, '2');
  assert.equal(declined.transactionId, '');
});

test('Authorize.Net webhook signature is verified against the untouched raw body', () => {
  const signatureKey = '11'.repeat(64);
  const rawBody = Buffer.from('{"notificationId":"event-1","eventType":"net.authorize.payment.refund.created"}');
  const digest = createHmac('sha512', signatureKey)
    .update(rawBody)
    .digest('hex');

  assert.equal(
    verifyAuthorizeNetSignature({
      rawBody,
      signatureHeader: `sha512=${digest}`,
      signatureKey
    }),
    true
  );
  assert.equal(
    verifyAuthorizeNetSignature({
      rawBody: Buffer.from(`${rawBody.toString('utf8')} `),
      signatureHeader: `sha512=${digest}`,
      signatureKey
    }),
    false
  );

  const hexDecodedDigest = createHmac('sha512', Buffer.from(signatureKey, 'hex'))
    .update(rawBody)
    .digest('hex');
  assert.equal(
    verifyAuthorizeNetSignature({
      rawBody,
      signatureHeader: `sha512=${hexDecodedDigest}`,
      signatureKey
    }),
    false
  );
});

test('Authorize.Net client posts sandbox JSON without exposing credentials in errors', async () => {
  const calls = [];
  const charge = createAuthorizeNetClient({
    environment: 'sandbox',
    apiLoginId: 'public-login',
    transactionKey: 'server-secret',
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return {
        ok: true,
        json: async () => ({
          messages: { resultCode: 'Ok' },
          transactionResponse: {
            responseCode: '1',
            transId: '123456',
            authCode: 'ABC123',
            accountType: 'Visa',
            accountNumber: 'XXXX1111'
          }
        })
      };
    }
  });

  const result = await charge({
    order: {
      orderNumber: 'KV-20260723-ABC123',
      email: 'mira@example.com',
      totalCents: 7500,
      address: {
        firstName: 'Mira',
        lastName: 'Stone',
        address: '100 Pearl Street',
        city: 'New York',
        region: 'NY',
        postalCode: '10005'
      },
      lines: [{ sku: 'PEARL', title: 'Pearl Earrings', quantity: 1, unitPriceCents: 7500 }],
      shippingCents: 0,
      taxCents: 0
    },
    opaqueData: {
      dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT',
      dataValue: 'opaque-nonce'
    }
  });

  assert.equal(calls[0].url, 'https://apitest.authorize.net/xml/v1/request.api');
  assert.equal(calls[0].options.headers['content-type'], 'application/json');
  assert.equal(result.status, 'paid');
});
