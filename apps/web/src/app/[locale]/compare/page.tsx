import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CompareScreen } from '@/components/compare-screen';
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

  return (
    <main className="h-dvh overflow-hidden bg-ink p-6">
      <div className="h-full rounded-window bg-grass p-6">
        <CompareScreen />
      </div>
    </main>
  );
}
