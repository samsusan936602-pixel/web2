import { notFound } from 'next/navigation';
import ProductDetailClient from '@/components/ProductDetailClient';
import SubpageHeader from '@/components/SubpageHeader';
import { getProductBySlug, materialDisclosures, products } from '@/lib/catalog';
import { buildBreadcrumbJsonLd, buildProductJsonLd, buildProductMetadata } from '@/lib/seo';

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};

  return buildProductMetadata(product);
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const recommendations = products
    .filter((item) => item.id !== product.id)
    .filter((item) => item.category === product.category || item.tags.some((tag) => product.tags.includes(tag)))
    .slice(0, 3);

  const productJsonLd = buildProductJsonLd(product);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(product);

  return (
    <main className="detail-page pdp-page">
      <SubpageHeader activeCategory={product.category} />
      <ProductDetailClient product={product} recommendations={recommendations} materialDisclosures={materialDisclosures} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
    </main>
  );
}
