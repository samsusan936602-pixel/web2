import {
  buildContactPayload,
  cleanText,
  emailPattern,
  validateContactPayload,
  normalizeEmail
} from './contact-contract.mjs';

export { buildContactPayload, validateContactPayload } from './contact-contract.mjs';

export const PUBLIC_SUPPORT_EMAIL = 'support@orscmakeyon.com';
export const SUPPORT_SENDER_NAME = 'KAYVORA Customer Care';

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function paragraph(value) {
  return escapeHtml(value).replace(/\n/g, '<br>');
}

function requireRecipient(options = {}) {
  const recipientEmail = normalizeEmail(options.recipientEmail);
  if (!emailPattern.test(recipientEmail)) {
    throw new Error('A valid support recipient email is required.');
  }
  return recipientEmail;
}

function senderFromOptions(options = {}) {
  return {
    name: cleanText(options.senderName, 120) || SUPPORT_SENDER_NAME,
    email: normalizeEmail(options.senderEmail) || PUBLIC_SUPPORT_EMAIL
  };
}

export function buildBrevoContactEmail(payload, options = {}) {
  const contact = buildContactPayload(payload);
  const recipientEmail = requireRecipient(options);
  const customerName = contact.name || 'Storefront visitor';
  const orderLine = contact.orderReference ? `<p><strong>Order/reference:</strong> ${escapeHtml(contact.orderReference)}</p>` : '';

  return {
    sender: senderFromOptions(options),
    to: [{ email: recipientEmail }],
    replyTo: { email: contact.email, name: customerName },
    subject: `[KAYVORA] ${contact.subject}`,
    htmlContent: [
      '<h2>New storefront contact message</h2>',
      `<p><strong>Name:</strong> ${escapeHtml(customerName)}</p>`,
      `<p><strong>Email:</strong> ${escapeHtml(contact.email)}</p>`,
      `<p><strong>Topic:</strong> ${escapeHtml(contact.subject)}</p>`,
      orderLine,
      `<p><strong>Message:</strong><br>${paragraph(contact.message)}</p>`
    ].join(''),
    textContent: [
      'New storefront contact message',
      `Name: ${customerName}`,
      `Email: ${contact.email}`,
      `Topic: ${contact.subject}`,
      contact.orderReference ? `Order/reference: ${contact.orderReference}` : '',
      '',
      contact.message
    ].filter(Boolean).join('\n')
  };
}

export function buildBrevoNewsletterEmail(payload, options = {}) {
  const email = normalizeEmail(payload?.email);
  const recipientEmail = requireRecipient(options);
  if (!emailPattern.test(email)) {
    throw new Error('A valid subscriber email is required.');
  }

  return {
    sender: senderFromOptions(options),
    to: [{ email: recipientEmail }],
    replyTo: { email: PUBLIC_SUPPORT_EMAIL, name: SUPPORT_SENDER_NAME },
    subject: '[KAYVORA] New newsletter signup',
    htmlContent: `<h2>New newsletter signup</h2><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Source:</strong> ${escapeHtml(payload?.source || 'footer_newsletter')}</p>`,
    textContent: `New newsletter signup\nEmail: ${email}\nSource: ${payload?.source || 'footer_newsletter'}`
  };
}
