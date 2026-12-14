import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { localizedPaths, PAGES, siteUrl } from '@/shared/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const absolute = (languages: Record<string, string>) =>
    Object.fromEntries(Object.entries(languages).map(([key, path]) => [key, `${base}${path}`]));

  return PAGES.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${base}/${locale}${path}`,
      changeFrequency: 'monthly' as const,
      priority: path === '' ? 1 : 0.8,
      alternates: { languages: absolute(localizedPaths(path)) },
    })),
  );
}
