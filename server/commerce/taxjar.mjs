function dollars(cents) {
  return Number((Number(cents) / 100).toFixed(2));
}

export function isTaxJarEnabled({ environment, apiToken } = {}) {
  return ['sandbox', 'production'].includes(String(environment || '').toLowerCase())
    && Boolean(String(apiToken || '').trim());
}

export function createTaxJarClient({
  apiToken,
  environment = 'sandbox',
  origin = {},
  fetchImpl = fetch,
  timeoutMs = 10000
} = {}) {
  const endpoint = environment === 'production'
    ? 'https://api.taxjar.com/v2/taxes'
    : 'https://api.sandbox.taxjar.com/v2/taxes';

  return async function calculateTax({
    address,
    lines,
    subtotalCents,
    shippingCents
  }) {
    if (!apiToken) throw new Error('TaxJar API token is not configured.');
    const requestBody = {
      from_country: origin.country || 'US',
      from_zip: origin.zip,
      from_state: origin.state,
      from_city: origin.city,
      from_street: origin.street,
      to_country: 'US',
      to_zip: address.postalCode,
      to_state: address.region,
      to_city: address.city,
      to_street: address.address,
      amount: dollars(subtotalCents),
      shipping: dollars(shippingCents),
      line_items: lines.map((line) => ({
        id: line.productId,
        quantity: line.quantity,
        product_identifier: line.sku,
        unit_price: dollars(line.unitPriceCents)
      }))
    };
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        authorization: `Bearer ${apiToken}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (!response.ok) {
      throw new Error(`TaxJar request failed with status ${response.status}.`);
    }
    const result = await response.json();
    const amount = Number(result?.tax?.amount_to_collect);
    if (!Number.isFinite(amount) || amount < 0) throw new Error('TaxJar returned an invalid tax amount.');
    return {
      taxCents: Math.round(amount * 100),
      provider: 'taxjar'
    };
  };
}
