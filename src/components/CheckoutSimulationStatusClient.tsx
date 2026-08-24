'use client';

import { CheckCircle2, Clock3, XCircle } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CART_STORAGE_KEY } from '@/lib/storefront-commerce.mjs';

type PublicOrder = {
  orderNumber: string;
  status: string;
  lines?: Array<{
    title: string;
    quantity: number;
    lineTotalCents: number;
  }>;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  payment?: {
    accountType?: string;
    message?: string;
  };
  customer?: {
    email?: string;
  };
};

function formatCents(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(Number(value) / 100);
}

export default function CheckoutSimulationStatusClient() {
  const searchParams = useSearchParams();
  const sessionId = searchParams?.get('session_id') || '';
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
      setReady(true);
      setMessage('No valid checkout session was provided.');
      return;
    }

    let active = true;
    const load = async () => {
      try {
        const response = await fetch(`/api/checkout/session-status?session_id=${encodeURIComponent(sessionId)}`, {
          cache: 'no-store'
        });
        const body = await response.json();
        if (!response.ok) throw new Error(body.message || 'Order status is unavailable.');
        if (!active) return;
        setOrder(body.order);
        setMessage('');
        setReady(true);
        if (body.order?.status === 'paid') {
          window.localStorage.removeItem(CART_STORAGE_KEY);
        }
      } catch (error) {
        if (!active) return;
        setMessage(error instanceof Error ? error.message : 'Order status is unavailable.');
        setReady(true);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [sessionId]);

  const approved = order?.status === 'paid';
  const review = order?.status === 'payment_processing';
  const StatusIcon = approved ? CheckCircle2 : review ? Clock3 : XCircle;
  const lines = Array.isArray(order?.lines) ? order.lines : [];

  return (
    <section className="commerce-panel auth-panel checkout-status-panel">
      <span className="contract-label">checkout status</span>
      <h1>{approved ? 'Order received' : review ? 'Payment processing' : 'Order status'}</h1>
      {!ready ? (
        <p>Loading secure order status.</p>
      ) : order ? (
        <>
          <div className={`order-status-banner ${approved ? 'approved' : review ? 'review' : 'error'}`}>
            <StatusIcon size={22} aria-hidden="true" />
            <div>
              <strong>{order.payment?.message || (approved ? 'Payment approved.' : 'Review the status below.')}</strong>
              <span>Reference {order.orderNumber}</span>
            </div>
          </div>
          <div className="simulation-summary">
            <div>
              <span>Items</span>
              <strong>{lines.reduce((sum, line) => sum + line.quantity, 0)} pieces</strong>
              <em>{lines.length
                ? lines.map((line) => `${line.title} x ${line.quantity}`).join(', ')
                : 'Order items are syncing.'}</em>
            </div>
            <div>
              <span>Payment</span>
              <strong>{order.payment?.accountType || 'Stripe secure checkout'}</strong>
              {order.customer?.email ? <em>{order.customer.email}</em> : null}
            </div>
            <div>
              <span>Order total</span>
              <strong>{formatCents(order.totalCents)}</strong>
              <em>Includes {formatCents(order.shippingCents)} shipping and {formatCents(order.taxCents)} tax.</em>
            </div>
          </div>
        </>
      ) : (
        <div className="commerce-empty">
          <strong>Order status is unavailable.</strong>
          <span>{message || 'Return to checkout and review the order again.'}</span>
        </div>
      )}
      <p className="contract-note">Keep the order reference for customer care requests.</p>
      <a className="secondary" href={approved ? '/' : '/checkout'}>
        {approved ? 'Continue shopping' : 'Return to checkout'}
      </a>
    </section>
  );
}
