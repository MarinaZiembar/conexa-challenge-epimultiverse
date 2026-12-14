import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';

export const OG_IMAGE = { url: '/og-image.jpg', width: 1200, height: 630 } as const;
export const NO_INDEX = {
  index: false,
  follow: false,
  googleBot: { index: false, follow: false },
} as const;

export const OG_LOCALES: Record<Locale, string> = { es: 'es_AR', en: 'en_US' };
export const PAGES = ['', '/compare'] as const;
export type PagePath = (typeof PAGES)[number];

type Env = Record<string, string | undefined>;

export function siteUrl(env: Env = process.env) {
  if (env.NEXT_PUBLIC_SITE_URL) {
    return env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  }
  if (env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return 'http://localhost:3000';
}

export function localizedPaths(path: PagePath) {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [locale, `/${locale}${path}`]),
  ) as Record<Locale | 'x-default', string>;
  languages['x-default'] = `/${routing.defaultLocale}${path}`;
  return languages;
}

type SharingOptions = {
  locale: Locale;
  path: PagePath;
  title: string;
  description: string;
  siteName: string;
  imageAlt: string;
};

export function sharingMetadata({
  locale,
  path,
  title,
  description,
  siteName,
  imageAlt,
}: SharingOptions): Metadata {
  const url = `/${locale}${path}`;
  const image = { ...OG_IMAGE, alt: imageAlt };

  return {
    alternates: { canonical: url, languages: localizedPaths(path) },
    openGraph: {
      type: 'website',
      url,
      siteName,
      title,
      description,
      locale: OG_LOCALES[locale],
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => OG_LOCALES[other]),
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
