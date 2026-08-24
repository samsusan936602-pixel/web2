import { notFound } from 'next/navigation';
import SubpageHeader from '@/components/SubpageHeader';
import { categoryLandings, categoryPath, getCategoryLanding, getCategoryProducts } from '@/lib/categories';
import { products } from '@/lib/catalog';
import { materialOptionsFromText } from '@/lib/material-options';
import type { Product } from '@/lib/types';

function formatPrice(value: number) {
  const hasCents = !Number.isInteger(value);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0
  }).format(value);
}

function isStandaloneProductImage(src: string) {
  return !src.includes('products-contact') && !src.includes('lookbook-contact');
}

function CategoryProductTile({ product }: { product: Product }) {
  const standalone = isStandaloneProductImage(product.image);
  const materialOptions = materialOptionsFromText(product.material);

  return (
    <article className="category-product-card">
      <a href={`/products/${product.slug}`} aria-label={`View ${product.title}`}>
        <span
          className={`category-product-image ${standalone ? 'standalone' : ''}`}
          style={
            standalone
              ? undefined
              : {
                  backgroundImage: `url(${product.image})`,
                  backgroundPosition: product.imagePosition
                }
          }
        >
          {standalone ? <img src={product.image} alt="" loading="lazy" decoding="async" /> : null}
        </span>
      </a>
      <div className="category-product-meta">
        <h2>{product.title}</h2>
        <strong>{formatPrice(product.price)}</strong>
      </div>
      <p>{product.description}</p>
      <div className="category-material-dots" aria-label={`${product.title} materials`}>
        {materialOptions.map((option) => (
          <span key={option.label} className={`swatch material-${option.kind}`} title={option.label} aria-label={option.label} />
        ))}
      </div>
    </article>
  );
}

export function generateStaticParams() {
  return categoryLandings.map((category) => ({ slug: category.slug }));
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategoryLanding(slug);
  if (!category) notFound();

  const categoryProducts = getCategoryProducts(category, products);
  const heroProduct = categoryProducts[category.heroProductIndex % categoryProducts.length] || categoryProducts[0];
  const relatedCategories = categoryLandings.filter((item) => category.relatedSlugs.includes(item.slug));
  const visibleProducts = categoryProducts.slice(0, 12);

  return (
    <main className="category-page">
      <SubpageHeader activeCategory={category.slug} />
      <section className="category-hero">
        <div>
          <span>{category.eyebrow}</span>
          <h1>{category.title}</h1>
          <p>{category.description}</p>
          <div className="category-hero-actions">
            <a className="primary" href="#category-products">Shop {category.label}</a>
            <a className="secondary" href="/policies/material-disclosures">Material guide</a>
          </div>
        </div>
        {heroProduct ? (
          <div className="category-hero-card" aria-label={`${category.label} featured piece`}>
            <CategoryProductTile product={heroProduct} />
          </div>
        ) : null}
      </section>

      <section className="category-editorial">
        <div className="category-edit-note">
          <span>Styling note</span>
          <p>{category.editorial}</p>
        </div>
        <div>
          {category.materials.map((material) => (
            <span key={material}>{material}</span>
          ))}
        </div>
      </section>

      <section className="category-shop" id="category-products">
        <div className="category-section-head">
          <span>{visibleProducts.length} pieces</span>
          <h2>{category.label} edit</h2>
        </div>
        <div className="category-product-grid">
          {visibleProducts.map((product) => (
            <CategoryProductTile key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="category-trust-band">
        <div>
          <span>Care note</span>
          <p>Keep plated and pearl jewelry dry, store pieces separately, and review each product page for material-specific details.</p>
          <div className="category-care-links" aria-label="Care and material guidance">
            <a href="/policies/care-guide">Care guide</a>
            <a href="/policies/material-disclosures">Material disclosures</a>
            <a href="/policies/size-fit">Size & Fit</a>
          </div>
        </div>
        <div>
          <span>Style notes</span>
          {category.styleNotes.map((note) => (
            <strong key={note}>{note}</strong>
          ))}
        </div>
      </section>

      <section className="category-related" aria-label="Explore more categories">
        <span>Continue exploring</span>
        <div>
          {relatedCategories.map((item) => (
            <a key={item.slug} href={categoryPath(item.slug)}>
              {item.label}
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
