import DemoAuthClient from '@/components/DemoAuthClient';

export const metadata = {
  title: 'Login | KAYVORA',
  description: 'Customer login for the KAYVORA account experience.'
};

export default function LoginPage() {
  return (
    <main className="commerce-page auth-page">
      <a href="/" className="back-link">Back to KAYVORA</a>
      <DemoAuthClient mode="login" />
    </main>
  );
}
