import { NextResponse } from 'next/server';
import { validateNewsletterPayload } from '@/lib/storefront-commerce.mjs';

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, status: 'error', message: 'Enter a valid email address.' },
      { status: 400 }
    );
  }

  const result = validateNewsletterPayload(body);
  return NextResponse.json(result, { status: result.ok ? 202 : 400 });
}
