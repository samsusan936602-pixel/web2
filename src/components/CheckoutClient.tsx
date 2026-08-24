'use client';

import { EmbeddedCheckout, EmbeddedCheckoutProvider } from '@stripe/react-stripe-js';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { CreditCard, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CartLine } from '@/lib/types';
import { CART_STORAGE_KEY } from '@/lib/storefront-commerce.mjs';

type CheckoutConfig = {
  enabled: boolean;
  provider: 'stripe' | 'authorizenet';
  environment: 'sandbox' | 'production';
  publishableKey: string;
};

type OrderLine = {
  productId?: string;
  variantId: string;
  sku?: string;
  title: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  image?: string;
  selectedOptions: Record<string, string>;
};

type StripeSessionResponse = {
  ok: boolean;
  clientSecret: string;
  sessionId: string;
  order: {
    orderNumber: string;
    lines: OrderLine[];
    subtotalCents: number;
    shippingCents: number;
    taxCents: number;
    taxStatus: string;
    totalCents: number;
  };
  message?: string;
};

function formatDollars(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(value);
}

function formatCents(value: number) {
  return formatDollars(Number(value) / 100);
}

function readCartLines(): CartLine[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function stripeCartPayload(lines: CartLine[]) {
  return {
    lines: lines.map((line) => ({
      productId: String(line.productId || ''),
      variantId: String(line.variantId || ''),
      quantity: Number(line.quantity) || 1
    }))
  };
}

async function readJson(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body?.message || 'Checkout is temporarily unavailable.');
  }
  return body;
}

function displayLineFromCart(line: CartLine): OrderLine {
  return {
    productId: line.productId,
    variantId: line.variantId,
    sku: line.sku,
    title: line.title,
    quantity: line.quantity,
    unitPriceCents: Math.round(line.unitPrice * 100),
    lineTotalCents: Math.round(line.unitPrice * line.quantity * 100),
    image: line.image,
    selectedOptions: line.selectedOptions || {}
  };
}

export default function CheckoutClient() {
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [config, setConfig] = useState<CheckoutConfig | null>(null);
  const [session, setSession] = useState<StripeSessionResponse | null>(null);
  const [message, setMessage] = useState('');

  const localSubtotal = useMemo(
    () => lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
    [lines]
  );
  const itemCount = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity, 0),
    [lines]
  );

  useEffect(() => {
    const cartLines = readCartLines();
    setLines(cartLines);
    setReady(true);
    fetch('/api/checkout/config', { cache: 'no-store' })
      .then(readJson)
      .then((body) => setConfig(body as CheckoutConfig))
      .catch(() => {
        setConfig({
          enabled: false,
          provider: 'stripe',
          environment: 'production',
          publishableKey: ''
        });
        setMessage('Secure checkout is not configured yet.');
      });
  }, []);

  const fetchClientSecret = useCallback(async () => {
    if (!lines.length) throw new Error('Your cart is empty.');
    if (!config?.enabled || config.provider !== 'stripe') {
      throw new Error('Secure checkout is not configured yet.');
    }
    const response = await fetch('/api/checkout/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(stripeCartPayload(lines))
    });
    const body = await readJson(response) as StripeSessionResponse;
    setSession(body);
    return body.clientSecret;
  }, [config, lines]);

  useEffect(() => {
    if (!config?.enabled || config.provider !== 'stripe' || !config.publishableKey) return;
    setStripePromise(loadStripe(config.publishableKey));
  }, [config]);

  const displayLines = session?.order.lines || lines.map(displayLineFromCart);
  const canLoadStripe = Boolean(
    ready
    && lines.length
    && config?.enabled
    && config.provider === 'stripe'
    && stripePromise
  );

  return (
    <section className="checkout-grid" aria-label="Checkout">
      <div className="commerce-panel checkout-panel">
        <span className="contract-label"><LockKeyhole size={14} aria-hidden="true" /> secure checkout</span>
        <h1>Checkout</h1>
        <p>Stripe securely collects your email, US shipping address, tax, and card details inside the embedded payment form.</p>
        {config && (!config.enabled || config.provider !== 'stripe') ? (
          <div className="checkout-availability" role="status">
            <strong>Payment checkout is temporarily unavailable.</strong>
            <span>Your cart remains saved while secure card processing is configured.</span>
          </div>
        ) : null}

        {!ready ? (
          <div className="stripe-checkout-shell" role="status">Loading checkout.</div>
        ) : lines.length === 0 ? (
          <div className="commerce-empty checkout-empty">
            <strong>Your cart is empty.</strong>
            <span>Add a piece from the storefront to begin checkout.</span>
            <a href="/#shop" className="secondary">Browse jewelry</a>
          </div>
        ) : canLoadStripe ? (
          <div className="stripe-checkout-shell">
            <div className="secure-payment-step stripe-payment-heading">
              <div>
                <CreditCard size={20} aria-hidden="true" />
                <span>
                  <strong>Pay securely with Stripe</strong>
                  <small>USD only. Shipping is limited to United States addresses.</small>
                </span>
              </div>
            </div>
            <EmbeddedCheckoutProvider
              stripe={stripePromise}
              options={{ fetchClientSecret }}
            >
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
          </div>
        ) : (
          <div className="checkout-availability" role="status">
            <strong>Secure checkout is loading.</strong>
            <span>{message || 'Refresh the page if the payment form does not appear.'}</span>
          </div>
        )}

        {message ? <p className="checkout-message" role="status">{message}</p> : null}
        <p className="contract-note">
          KAYVORA never receives or stores your full card number or security code.
        </p>
      </div>

      <aside className="commerce-panel order-summary-panel">
        <div className="panel-kicker">Order review</div>
        <h2>Your cart</h2>
        {!ready ? (
          <p className="contract-note">Loading cart.</p>
        ) : displayLines.length === 0 ? (
          <div className="commerce-empty">
            <strong>Your cart is empty.</strong>
            <span>Add a piece from the storefront to begin checkout.</span>
            <a href="/#shop" className="secondary">Browse jewelry</a>
          </div>
        ) : (
          <div className="checkout-lines">
            {displayLines.map((line) => (
              <div className="checkout-line" key={line.variantId}>
                {line.image ? <img src={line.image} alt="" /> : <span aria-hidden="true" />}
                <div>
                  <strong>{line.title}</strong>
                  <span>{Object.entries(line.selectedOptions || {}).map(([name, value]) => `${name}: ${value}`).join(' | ') || 'Default selection'}</span>
                  <em>Qty {line.quantity}</em>
                </div>
                <b>{formatCents(line.lineTotalCents)}</b>
              </div>
            ))}
          </div>
        )}

        {session?.order ? (
          <div className="checkout-totals" aria-label="Server-confirmed order total">
            <div><span>Subtotal</span><strong>{formatCents(session.order.subtotalCents)}</strong></div>
            <div><span>Shipping</span><strong>{formatCents(session.order.shippingCents)}</strong></div>
            <div><span>Tax</span><strong>Calculated by Stripe</strong></div>
            <div className="checkout-total"><span>Due in Stripe</span><strong>{formatCents(session.order.totalCents)}</strong></div>
          </div>
        ) : (
          <div className="checkout-total">
            <span>{itemCount} items</span>
            <strong>{formatDollars(localSubtotal)}</strong>
          </div>
        )}
        <div className="delivery-method">
          <ShieldCheck size={18} aria-hidden="true" />
          <span>Standard US shipping</span>
          <strong>{session?.order ? formatCents(session.order.shippingCents) : 'Free at $75'}</strong>
          <em>$6.95 below $75. Stripe calculates applicable US tax at checkout.</em>
        </div>
        <p className="contract-note">
          {session?.order ? `Reference ${session.order.orderNumber}.` : 'Final tax and payment details appear inside Stripe.'}
        </p>
      </aside>
    </section>
  );
}
