function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatMoney(cents) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(Number(cents) / 100);
}

export function createCommerceEmailSender({
  apiKey,
  senderEmail,
  supportEmail,
  fetchImpl = fetch
}) {
  return async function sendEmail(message) {
    if (!apiKey || !senderEmail || !supportEmail) {
      throw new Error('Commerce email relay is not configured.');
    }
    const response = await fetchImpl('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        sender: { name: 'KAYVORA Support', email: senderEmail },
        replyTo: { name: 'KAYVORA Support', email: senderEmail },
        ...message,
        to: message.to || [{ email: supportEmail }]
      }),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error(`Brevo request failed with status ${response.status}.`);
  };
}

export async function sendOrderConfirmationEmail(sendEmail, order) {
  const items = order.lines
    .map((line) => `<li>${escapeHtml(line.title)} &times; ${line.quantity} - ${formatMoney(line.lineTotalCents)}</li>`)
    .join('');
  await sendEmail({
    to: [{ email: order.email }],
    subject: `KAYVORA order ${order.orderNumber}`,
    htmlContent: `
      <h1>Thank you for your KAYVORA order</h1>
      <p>Your payment was approved. Keep this reference: <strong>${escapeHtml(order.orderNumber)}</strong>.</p>
      <ul>${items}</ul>
      <p>Total: <strong>${formatMoney(order.totalCents)}</strong></p>
      <p>Customer care will send shipping updates when fulfillment begins.</p>
    `
  });
}

export async function sendTaxFailureAlert(sendEmail, order) {
  await sendEmail({
    subject: `Tax calculation alert for ${order.orderNumber}`,
    htmlContent: `
      <p>TaxJar did not return a tax amount for checkout ${escapeHtml(order.orderNumber)}.</p>
      <p>The approved zero-tax fallback was applied. Review the order before fulfillment.</p>
    `
  });
}

export async function sendStripeOrderEmails(sendEmail, order) {
  const items = (order.lines || [])
    .map((line) => `<li>${escapeHtml(line.title)} &times; ${line.quantity} - ${formatMoney(line.lineTotalCents)}</li>`)
    .join('');
  const customer = order.customer || {};
  const address = customer.address || {};
  const customerEmail = String(customer.email || '').trim().toLowerCase();
  const shippingAddress = [
    customer.name,
    address.line1,
    address.line2,
    [address.city, address.state, address.postal_code].filter(Boolean).join(', '),
    address.country
  ].filter(Boolean).map(escapeHtml).join('<br>');

  if (customerEmail) {
    await sendEmail({
      to: [{ email: customerEmail }],
      subject: `KAYVORA order ${order.orderNumber}`,
      htmlContent: `
        <h1>Thank you for your KAYVORA order</h1>
        <p>Your payment was approved. Keep this reference: <strong>${escapeHtml(order.orderNumber)}</strong>.</p>
        <ul>${items}</ul>
        <p>Total: <strong>${formatMoney(order.totalCents)}</strong></p>
        <p>Customer care will send shipping updates when fulfillment begins.</p>
      `
    });
  }

  await sendEmail({
    subject: `New KAYVORA paid order ${order.orderNumber}`,
    htmlContent: `
      <h1>New paid order</h1>
      <p>Reference: <strong>${escapeHtml(order.orderNumber)}</strong></p>
      <p>Customer: ${escapeHtml(customerEmail || 'Email unavailable')}</p>
      <p>Phone: ${escapeHtml(customer.phone || 'Not provided')}</p>
      <p>Total: <strong>${formatMoney(order.totalCents)}</strong></p>
      <ul>${items}</ul>
      <h2>Shipping address</h2>
      <p>${shippingAddress || 'Address unavailable'}</p>
      <p>Payment was processed by Stripe embedded checkout.</p>
    `
  });
}
