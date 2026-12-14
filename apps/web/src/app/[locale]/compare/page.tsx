import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AppFooter } from '@/components/app-footer';
import { AppWindow } from '@/components/app-window';
import { CompareScreen } from '@/components/compare-screen';
import { MAIN_ID } from '@/components/skip-link';
import type { Locale } from '@/i18n/routing';
import { sharingMetadata } from '@/shared/lib/seo';

type ComparePageProps = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata({ params }: ComparePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });
  const appName = (await getTranslations({ locale, namespace: 'common' }))('appName');
  const title = t('compareTitle');

  return {
    title,
    ...sharingMetadata({
      locale,
      path: '/compare',
      title: `${title} · ${appName}`,
      description: t('compareDescription'),
      siteName: appName,
      imageAlt: t('ogAlt'),
    }),
  };
}

export default async function ComparePage({ params }: ComparePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'metadata' });

  return (
    <>
      <main id={MAIN_ID} tabIndex={-1} className="flex flex-1 flex-col px-3 sm:px-6 lg:min-h-0">
        <h1 className="sr-only">{t('compareTitle')}</h1>
        <AppWindow>
          <CompareScreen />
        </AppWindow>
      </main>
      <AppFooter />
    </>
  );
}
