import type { MetadataRoute } from 'next';
import { policies, products } from '@/lib/catalog';
import { categoryLandings } from '@/lib/categories';
import { absoluteUrl, categoryUrl, policyUrl, productUrl } from '@/lib/seo';

export const revalidate = false;

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl('/'),
      changeFrequency: 'weekly',
      priority: 1
    },
    ...products.map((product) => ({
      url: productUrl(product.slug),
      changeFrequency: 'weekly' as const,
      priority: 0.8
    })),
    ...categoryLandings.map((category) => ({
      url: categoryUrl(category.slug),
      changeFrequency: 'weekly' as const,
      priority: 0.75
    })),
    ...policies.map((policy) => ({
      url: policyUrl(policy.slug),
      changeFrequency: 'monthly' as const,
      priority: 0.4
    }))
  ];
}
