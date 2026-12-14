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
import { NO_INDEX, sharingMetadata, siteUrl } from '@/shared/lib/seo';
import { AppProviders } from '@/shared/providers/app-providers';
import '../globals.css';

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
    metadataBase: new URL(siteUrl()),
    title: { default: appName, template: `%s · ${appName}` },
    description,
    applicationName: appName,
    robots: NO_INDEX,
    manifest: `/${locale}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: appName, statusBarStyle: 'black-translucent' },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '16x16 32x32' },
        { url: '/favicon.svg', type: 'image/svg+xml' },
      ],
      apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
    },
    ...sharingMetadata({
      locale,
      path: '',
      title: appName,
      description,
      siteName: appName,
      imageAlt: t('ogAlt'),
    }),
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
