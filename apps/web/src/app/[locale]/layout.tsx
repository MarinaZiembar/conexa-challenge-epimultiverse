import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { unbounded } from '../fonts';
import { AppHeader } from '@/components/app-header';
import { ExperienceOverlay } from '@/components/experience-overlay';
import { NetworkStatus } from '@/components/network-status';
import { SkipLink } from '@/components/skip-link';
import { UpdatePrompt } from '@/components/update-prompt';
import { routing } from '@/i18n/routing';
import { AppProviders } from '@/shared/providers/app-providers';
import '../globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

const OG_LOCALES = { es: 'es_AR', en: 'en_US' } as const;

type LayoutProps = Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Omit<LayoutProps, 'children'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: 'metadata' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const appName = tCommon('appName');
  const description = t('description');

  return {
    metadataBase: new URL(siteUrl),
    title: { default: appName, template: `%s · ${appName}` },
    description,
    applicationName: appName,
    manifest: `/${locale}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: appName, statusBarStyle: 'black-translucent' },
    alternates: {
      canonical: `/${locale}`,
      languages: { es: '/es', en: '/en', 'x-default': '/es' },
    },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '32x32' },
        { url: '/favicon.svg', type: 'image/svg+xml' },
      ],
      apple: '/apple-touch-icon.png',
    },
    openGraph: {
      title: appName,
      description,
      type: 'website',
      locale: OG_LOCALES[locale],
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => OG_LOCALES[other]),
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: t('ogAlt') }],
    },
    twitter: {
      card: 'summary_large_image',
      title: appName,
      description,
      images: ['/og-image.jpg'],
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#333333',
};

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <html lang={locale} className={unbounded.variable}>
      <body className="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
        <NextIntlClientProvider>
          <AppProviders>
            <SkipLink />
            <AppHeader />
            {children}
            <NetworkStatus />
            <UpdatePrompt />
            <ExperienceOverlay />
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
