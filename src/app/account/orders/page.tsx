import { buildOrderHistoryContract } from '@/lib/commerce-contracts.mjs';

export const metadata = {
  title: 'Order History | KAYVORA',
  description: 'Customer order history for KAYVORA accounts.'
};

export default function AccountOrdersPage() {
  const contract = buildOrderHistoryContract();

  return (
    <main className="commerce-page account-page">
      <a href="/account" className="back-link">Back to account</a>
      <section className="commerce-panel account-records">
        <span className="contract-label">order records</span>
        <h1>Order history</h1>
        <p>Customer order records appear here when they are available for the account.</p>
        <div className="commerce-empty">
          <strong>{contract.message}</strong>
          <span>Use the order confirmation email for recent purchase details.</span>
        </div>
        <a className="secondary" href="/#shop">Browse jewelry</a>
      </section>
    </main>
  );
}
