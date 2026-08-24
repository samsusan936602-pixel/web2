import { Suspense } from 'react';
import CheckoutSimulationStatusClient from '@/components/CheckoutSimulationStatusClient';

export const metadata = {
  title: 'Checkout Status | KAYVORA',
  description: 'Checkout status for KAYVORA orders.'
};

export default function CheckoutStatusPage() {
  return (
    <main className="commerce-page auth-page">
      <a href="/" className="back-link">Back to KAYVORA</a>
      <Suspense fallback={<p>Loading secure order status.</p>}>
        <CheckoutSimulationStatusClient />
      </Suspense>
    </main>
  );
}
