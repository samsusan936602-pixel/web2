export const CONTACT_SUBJECTS = [
  'Product question',
  'Order support',
  'Shipping help',
  'Returns and exchanges',
  'Privacy request',
  'Other'
];

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function cleanText(value, maxLength = 2000) {
  return String(value || '').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

export function buildContactPayload(input = {}) {
  const subject = cleanText(input.subject, 120);
  return {
    name: cleanText(input.name, 120),
    email: normalizeEmail(input.email),
    subject: CONTACT_SUBJECTS.includes(subject) ? subject : 'Other',
    message: cleanText(input.message, 3000),
    orderReference: cleanText(input.orderReference, 120),
    source: 'storefront_contact'
  };
}

export function validateContactPayload(input = {}) {
  const payload = buildContactPayload(input);
  if (!emailPattern.test(payload.email)) {
    return { ok: false, status: 'error', message: 'Enter a valid email address.' };
  }
  if (payload.message.length < 20) {
    return { ok: false, status: 'error', message: 'Add a little more detail so customer care can help.' };
  }
  return {
    ok: true,
    status: 'success',
    message: 'Thanks. Customer care received your message.',
    payload
  };
}
