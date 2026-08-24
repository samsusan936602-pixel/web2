import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/700.css';
import './globals.css';

export const metadata = {
  title: 'KAYVORA | Lightweight Luxury Jewelry',
  description: "Women's everyday demi-fine jewelry storefront with material disclosures, care guidance, customer support, and clear shopping policies."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
