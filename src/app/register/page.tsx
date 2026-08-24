import DemoAuthClient from '@/components/DemoAuthClient';

export const metadata = {
  title: 'Register | KAYVORA',
  description: 'Customer registration for the KAYVORA account experience.'
};

export default function RegisterPage() {
  return (
    <main className="commerce-page auth-page">
      <a href="/" className="back-link">Back to KAYVORA</a>
      <DemoAuthClient mode="register" />
    </main>
  );
}
