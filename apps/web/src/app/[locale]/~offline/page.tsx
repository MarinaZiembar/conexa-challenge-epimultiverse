import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ReloadButton } from '@/components/reload-button';
import { MAIN_ID } from '@/components/skip-link';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

type OfflinePageProps = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata({ params }: OfflinePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'offline' });

  return { title: t('pageTitle'), robots: { index: false } };
}

export default async function OfflinePage({ params }: OfflinePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'offline' });

  return (
    <main
      id={MAIN_ID}
      tabIndex={-1}
      className="grid flex-1 place-content-center gap-6 bg-space px-6 pt-24 pb-10 text-center"
    >
      <h1 className="text-3xl font-bold text-acid-green uppercase">{t('pageTitle')}</h1>
      <p className="mx-auto max-w-md text-sm">{t('pageDescription')}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <ReloadButton>{t('retry')}</ReloadButton>
        <Link
          href="/compare"
          className="inline-flex min-h-11 items-center rounded-full border-2 border-acid-green px-6 text-sm font-semibold text-acid-green uppercase"
        >
          {t('home')}
        </Link>
      </div>
    </main>
  );
}
