import type { MetadataRoute } from 'next';
import { siteUrl } from '@/shared/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/serwist/', '/es/~offline', '/en/~offline'] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
