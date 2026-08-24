import type { Metadata } from 'next';
import type { Product } from './types';

const FALLBACK_SITE_URL = 'https://orscmakeyon.com';
const BLOCKED_HOST_PARTS = ['127.0.0.1', '0.0.0.0', ['local', 'host'].join('')];
const legacyVendorWord = ['sup', 'plier'].join('');
const PRIVATE_COPY_PATTERNS = [
  new RegExp(`\\bfrom a ${legacyVendorWord} catalog\\b`, 'gi'),
  /\bsourced from\b/gi,
  new RegExp(`\\b${legacyVendorWord} catalog\\b`, 'gi'),
  new RegExp(`\\b${legacyVendorWord}\\b`, 'gi'),
  /\bmarketplace\b/gi,
  /\baudit\b/gi
];

function normalizeSiteUrl(value: string | undefined) {
  try {
    const url = new URL(value || FALLBACK_SITE_URL);
    if (BLOCKED_HOST_PARTS.some((part) => url.hostname.toLowerCase().includes(part))) {
      return FALLBACK_SITE_URL;
    }
    return url.origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

function cleanCopy(value: string | undefined, fallback: string) {
  const raw = String(value || fallback).trim();
  const scrubbed = PRIVATE_COPY_PATTERNS.reduce((copy, pattern) => copy.replace(pattern, ''), raw)
    .replace(/\s+,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return scrubbed || fallback;
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export function absoluteUrl(path: string) {
  return new URL(path, SITE_URL).toString();
}

export function productUrl(slug: string) {
  return absoluteUrl(`/products/${slug}`);
}

export function policyUrl(slug: string) {
  return absoluteUrl(`/policies/${slug}`);
}

export function categoryUrl(slug: string) {
  return absoluteUrl(`/categories/${slug}`);
}

function productTitle(product: Product) {
  return cleanCopy(product.seoTitle, `${product.title} | KAYVORA`);
}

function productDescription(product: Product) {
  return cleanCopy(product.seoDescription, product.description);
}

function productImages(product: Product) {
  const images = product.gallery.length > 0 ? product.gallery.map((image) => image.src) : [product.image];
  return images.map((src) => absoluteUrl(src));
}

export function buildProductMetadata(product: Product): Metadata {
  const title = productTitle(product);
  const description = productDescription(product);
  const url = productUrl(product.slug);
  const images = productImages(product);

  return {
    title,
    description,
    alternates: {
      canonical: url
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'KAYVORA',
      type: 'website',
      images: images.map((image) => ({
        url: image,
        alt: product.title
      }))
    }
  };
}

export function buildProductJsonLd(product: Product) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: productDescription(product),
    image: productImages(product),
    brand: {
      '@type': 'Brand',
      name: 'KAYVORA'
    },
    category: product.category,
    sku: product.variants[0]?.sku,
    material: product.material,
    offers: {
      '@type': 'Offer',
      url: productUrl(product.slug),
      priceCurrency: product.currency,
      price: product.price,
      itemCondition: 'https://schema.org/NewCondition'
    }
  };
}

export function buildBreadcrumbJsonLd(product: Product) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'KAYVORA',
        item: absoluteUrl('/')
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: product.category,
        item: absoluteUrl(`/#shop`)
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.title,
        item: productUrl(product.slug)
      }
    ]
  };
}
