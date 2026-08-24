import { createHmac, timingSafeEqual } from 'node:crypto';

function dollars(cents) {
  return (Number(cents) / 100).toFixed(2);
}

function clean(value, maxLength) {
  return String(value || '').trim().slice(0, maxLength);
}

function addressPayload(address = {}) {
  return {
    firstName: clean(address.firstName, 50),
    lastName: clean(address.lastName, 50),
    address: clean(address.address, 60),
    city: clean(address.city, 40),
    state: clean(address.region, 40),
    zip: clean(address.postalCode, 20),
    country: 'US'
  };
}

export function buildAuthCaptureRequest({
  apiLoginId,
  transactionKey,
  order,
  opaqueData
}) {
  if (!opaqueData?.dataDescriptor || !opaqueData?.dataValue) {
    throw new Error('Authorize.Net opaque payment data is required.');
  }

  const lineItems = order.lines.map((line) => ({
    itemId: clean(line.sku || line.variantId, 31),
    name: clean(line.title, 31),
    description: clean(line.title, 255),
    quantity: String(line.quantity),
    unitPrice: dollars(line.unitPriceCents)
  }));

  const transactionRequest = {
    transactionType: 'authCaptureTransaction',
    amount: dollars(order.totalCents),
    payment: {
      opaqueData: {
        dataDescriptor: opaqueData.dataDescriptor,
        dataValue: opaqueData.dataValue
      }
    },
    order: {
      invoiceNumber: clean(order.orderNumber, 20),
      description: 'KAYVORA jewelry order'
    },
    lineItems: { lineItem: lineItems },
    tax: {
      amount: dollars(order.taxCents),
      name: 'Sales tax'
    },
    shipping: {
      amount: dollars(order.shippingCents),
      name: 'Standard shipping'
    },
    customer: {
      type: 'individual',
      email: clean(order.email, 255)
    },
    billTo: addressPayload(order.address),
    shipTo: addressPayload(order.address),
    transactionSettings: {
      setting: [
        { settingName: 'duplicateWindow', settingValue: '120' }
      ]
    }
  };
  const customerIp = clean(order.customerIp, 39);
  if (customerIp) transactionRequest.customerIP = customerIp;

  return {
    createTransactionRequest: {
      merchantAuthentication: {
        name: apiLoginId,
        transactionKey
      },
      refId: clean(order.orderNumber, 20),
      transactionRequest
    }
  };
}

function firstError(response) {
  const transactionError = response?.transactionResponse?.errors?.[0]
    || response?.transactionResponse?.errors?.error?.[0]
    || response?.transactionResponse?.errors?.error;
  const message = response?.messages?.message?.[0] || response?.messages?.message;
  return clean(transactionError?.errorText || message?.text || 'Payment could not be completed.', 240);
}

export function parseTransactionResponse(response = {}) {
  const transaction = response.transactionResponse || {};
  const responseCode = String(transaction.responseCode || '');
  const accountNumber = String(transaction.accountNumber || '');
  const base = {
    responseCode,
    transactionId: clean(transaction.transId, 64),
    authCode: clean(transaction.authCode, 32),
    accountType: clean(transaction.accountType, 32),
    accountLast4: accountNumber.replace(/\D/g, '').slice(-4)
  };

  if (responseCode === '1' && base.transactionId) {
    return { status: 'paid', ...base, message: 'Payment approved.' };
  }
  if (responseCode === '4') {
    return { status: 'payment_review', ...base, message: 'Payment is being reviewed.' };
  }
  if (responseCode === '2' || responseCode === '3') {
    return { status: 'payment_declined', ...base, message: firstError(response) };
  }
  return { status: 'payment_error', ...base, message: firstError(response) };
}

export function verifyAuthorizeNetSignature({
  rawBody,
  signatureHeader,
  signatureKey
}) {
  try {
    const suppliedHex = String(signatureHeader || '').replace(/^sha512=/i, '');
    if (!/^[a-f0-9]{128}$/i.test(suppliedHex) || !/^[a-f0-9]{128}$/i.test(signatureKey || '')) {
      return false;
    }
    const expected = createHmac('sha512', String(signatureKey))
      .update(Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody || ''))
      .digest();
    const supplied = Buffer.from(suppliedHex, 'hex');
    return supplied.length === expected.length && timingSafeEqual(supplied, expected);
  } catch {
    return false;
  }
}

export function createAuthorizeNetClient({
  environment = 'sandbox',
  apiLoginId,
  transactionKey,
  fetchImpl = fetch,
  timeoutMs = 15000
} = {}) {
  const endpoint = environment === 'production'
    ? 'https://api.authorize.net/xml/v1/request.api'
    : 'https://apitest.authorize.net/xml/v1/request.api';

  return async function chargePayment({ order, opaqueData, customerIp }) {
    if (!apiLoginId || !transactionKey) {
      throw new Error('Authorize.Net server credentials are not configured.');
    }
    const requestBody = buildAuthCaptureRequest({
      apiLoginId,
      transactionKey,
      order: { ...order, customerIp },
      opaqueData
    });
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json'
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (!response.ok) {
      throw new Error(`Authorize.Net request failed with status ${response.status}.`);
    }
    return parseTransactionResponse(await response.json());
  };
}
