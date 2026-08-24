export const metadata = {
  title: 'Not Found | KAYVORA',
  description: 'The requested KAYVORA page could not be found.'
};

export default function NotFoundPage() {
  return (
    <main className="commerce-page">
      <a href="/" className="back-link">Back to KAYVORA</a>
      <h1>Page not found</h1>
      <p>The page you are looking for is not available.</p>
    </main>
  );
}
