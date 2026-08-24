import DemoAccountClient from '@/components/DemoAccountClient';

export const metadata = {
  title: 'Account | KAYVORA',
  description: 'Account center for KAYVORA customers.'
};

export default function AccountPage() {
  return (
    <main className="commerce-page account-page">
      <a href="/" className="back-link">Back to KAYVORA</a>
      <DemoAccountClient />
    </main>
  );
}
