import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { MAIN_ID } from '@/components/skip-link';
import { Wordmark } from '@/components/wordmark';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

type HomePageProps = {
  params: Promise<{ locale: Locale }>;
};

export default function HomePage({ params }: HomePageProps) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations('home');

  return (
    <main
      id={MAIN_ID}
      tabIndex={-1}
      className="grid flex-1 place-content-center place-items-center gap-10 bg-space px-4 pt-24 pb-10"
    >
      <Wordmark />
      <Link
        href="/compare"
        className="rounded-full bg-acid-green px-8 py-4 text-sm font-semibold tracking-widest text-ink uppercase"
      >
        {t('start')}
      </Link>
    </main>
  );
}
