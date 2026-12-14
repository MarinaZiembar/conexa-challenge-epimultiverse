import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { HomeHero } from '@/components/home-hero';
import type { Locale } from '@/i18n/routing';

type HomePageProps = {
  params: Promise<{ locale: Locale }>;
};

export default function HomePage({ params }: HomePageProps) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return <HomeHero />;
}
