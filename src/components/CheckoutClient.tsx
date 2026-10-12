'use client';

import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { CartLine } from '@/lib/types';
import { CART_STORAGE_KEY } from '@/lib/storefront-commerce.mjs';

function formatDollars(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(value);
}

function readCartLines(): CartLine[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function CheckoutClient() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const subtotal = useMemo(
    () => lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
    [lines]
  );
  const itemCount = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity, 0),
    [lines]
  );

  useEffect(() => {
    setLines(readCartLines());
    setReady(true);
  }, []);

  return (
    <section className="checkout-grid" aria-label="Checkout">
      <div className="commerce-panel checkout-panel">
        <span className="contract-label"><LockKeyhole size={14} aria-hidden="true" /> checkout</span>
        <h1>Checkout</h1>
        <div className="checkout-availability" role="status">
          <strong>Payment checkout is temporarily unavailable.</strong>
          <span>Your cart remains saved while secure payment is configured.</span>
        </div>
        {!ready ? (
          <div className="checkout-review-shell" role="status">Loading your cart.</div>
        ) : lines.length === 0 ? (
          <div className="commerce-empty checkout-empty">
            <strong>Your cart is empty.</strong>
            <span>Add a piece from the storefront to begin checkout.</span>
            <a href="/#shop" className="secondary">Browse jewelry</a>
          </div>
        ) : (
          <div className="checkout-review-shell">
            <p className="contract-note">Your selected pieces are saved below. Payment will be enabled once the new secure gateway is ready.</p>
          </div>
        )}
      </div>

      <aside className="commerce-panel order-summary-panel">
        <div className="panel-kicker">Order review</div>
        <h2>Your cart</h2>
        {!ready ? (
          <p className="contract-note">Loading cart.</p>
        ) : lines.length === 0 ? (
          <div className="commerce-empty">
            <strong>Your cart is empty.</strong>
            <span>Add a piece from the storefront to begin checkout.</span>
            <a href="/#shop" className="secondary">Browse jewelry</a>
          </div>
        ) : (
          <div className="checkout-lines">
            {lines.map((line) => (
              <div className="checkout-line" key={line.variantId}>
                {line.image ? <img src={line.image} alt="" /> : <span aria-hidden="true" />}
                <div>
                  <strong>{line.title}</strong>
                  <span>{Object.entries(line.selectedOptions || {}).map(([name, value]) => `${name}: ${value}`).join(' | ') || 'Default selection'}</span>
                  <em>Qty {line.quantity}</em>
                </div>
                <b>{formatDollars(line.unitPrice * line.quantity)}</b>
              </div>
            ))}
          </div>
        )}
        <div className="checkout-total">
          <span>{itemCount} items</span>
          <strong>{formatDollars(subtotal)}</strong>
        </div>
        <div className="delivery-method">
          <ShieldCheck size={18} aria-hidden="true" />
          <span>Standard US shipping</span>
          <strong>Calculated when payment opens</strong>
          <em>Shipping and applicable tax will be confirmed by the replacement payment gateway.</em>
        </div>
      </aside>
    </section>
  );
}
