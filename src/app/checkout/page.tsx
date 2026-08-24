import CheckoutClient from '@/components/CheckoutClient';

export const metadata = {
  title: 'Checkout | KAYVORA',
  description: 'Checkout for the KAYVORA shopping cart.'
};

export default function CheckoutPage() {
  return (
    <main className="commerce-page checkout-page">
      <a href="/" className="back-link">Back to KAYVORA</a>
      <CheckoutClient />
    </main>
  );
}
