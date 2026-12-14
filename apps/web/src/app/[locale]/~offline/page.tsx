import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ReloadButton } from '@/components/reload-button';
import { MAIN_ID } from '@/components/skip-link';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import './page.styles.css';

type OfflinePageProps = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata({ params }: OfflinePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'offline' });

  return { title: t('pageTitle') };
}

export default async function OfflinePage({ params }: OfflinePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'offline' });

  return (
    <main id={MAIN_ID} tabIndex={-1} className="offline-page">
      <h1 className="offline-page__title">{t('pageTitle')}</h1>
      <p className="offline-page__text">{t('pageDescription')}</p>
      <div className="offline-page__actions">
        <ReloadButton>{t('retry')}</ReloadButton>
        <Link href="/compare" className="offline-page__link">
          {t('home')}
        </Link>
      </div>
    </main>
  );
}
