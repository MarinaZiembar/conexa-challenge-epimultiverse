import type { MetadataRoute } from 'next';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';

export async function buildManifest(locale: Locale): Promise<MetadataRoute.Manifest> {
  const t = await getTranslations({ locale, namespace: 'metadata' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const tManifest = await getTranslations({ locale, namespace: 'manifest' });

  return {
    id: '/',
    name: tCommon('appName'),
    short_name: tManifest('shortName'),
    description: t('description'),
    lang: locale,
    start_url: `/${locale}`,
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    theme_color: '#333333',
    background_color: '#06080c',
    categories: ['entertainment'],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    screenshots: [
      {
        src: `/screenshots/${locale}-desktop.png`,
        sizes: '1280x720',
        type: 'image/png',
        form_factor: 'wide',
        label: t('compareTitle'),
      },
      {
        src: `/screenshots/${locale}-mobile.png`,
        sizes: '390x844',
        type: 'image/png',
        form_factor: 'narrow',
        label: t('compareTitle'),
      },
    ],
  };
}
