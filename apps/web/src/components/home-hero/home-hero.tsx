import { useTranslations } from 'next-intl';
import { MAIN_ID } from '../skip-link';
import { Wordmark } from '../wordmark';
import { Link } from '@/i18n/navigation';
import './home-hero.styles.css';

export function HomeHero() {
  const t = useTranslations('home');

  return (
    <main id={MAIN_ID} tabIndex={-1} className="home-hero">
      <div className="home-hero__sky" aria-hidden="true" />
      <Wordmark as="h1" className="home-hero__title" />
      <div className="home-hero__stage" aria-hidden="true" data-testid="hero-stage">
        <div className="home-hero__portal" />
      </div>
      <p className="home-hero__subtitle">{t('subtitle')}</p>
      <Link href="/compare" className="home-hero__cta">
        {t('start')}
        <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
