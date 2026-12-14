import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AppFooter } from '@/components/app-footer';
import { CompareScreen } from '@/components/compare-screen';
import { MAIN_ID } from '@/components/skip-link';
import type { Locale } from '@/i18n/routing';

type ComparePageProps = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata({ params }: ComparePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });

  return {
    title: t('compareTitle'),
    alternates: {
      canonical: `/${locale}/compare`,
      languages: { es: '/es/compare', en: '/en/compare', 'x-default': '/es/compare' },
    },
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
        <div className="flex-1 rounded-window bg-grass p-4 sm:p-6 lg:min-h-0 lg:px-8">
          <CompareScreen />
        </div>
      </main>
      <AppFooter />
    </>
  );
}
