import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo';

export const revalidate = false;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/login', '/register', '/checkout', '/account', '/api/']
    },
    sitemap: absoluteUrl('/sitemap.xml')
  };
}
