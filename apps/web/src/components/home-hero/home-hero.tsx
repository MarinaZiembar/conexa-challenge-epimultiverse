import { VisuallyHidden } from '@epimultiverse/ui';
import { useTranslations } from 'next-intl';
import { HomeBackdrop } from '../home-backdrop';
import { HomeCta } from '../home-cta';
import { MAIN_ID } from '../skip-link';
import { Wordmark } from '../wordmark';
import './home-hero.styles.css';

export function HomeHero() {
  const t = useTranslations('home');

  return (
    <main id={MAIN_ID} tabIndex={-1} className="home-hero">
      <HomeBackdrop />
      <Wordmark as="h1" className="home-hero__title experience-fade" />
      <div className="home-hero__stage" data-testid="hero-stage">
        <div className="home-hero__portal" aria-hidden="true" data-testid="hero-portal" />
        <VisuallyHidden>{t('sceneDescription')}</VisuallyHidden>
      </div>
      <p className="home-hero__subtitle experience-fade">{t('subtitle')}</p>
      <HomeCta className="home-hero__cta experience-fade" />
    </main>
  );
}
