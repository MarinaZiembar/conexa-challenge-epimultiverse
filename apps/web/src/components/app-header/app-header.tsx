'use client';

import { useTranslations } from 'next-intl';
import { LanguageSwitch } from '../language-switch';
import { MotionToggle } from '../motion-toggle';
import { Wordmark } from '../wordmark';
import { Link, usePathname } from '@/i18n/navigation';
import './app-header.styles.css';

export function AppHeader() {
  const t = useTranslations('header');
  const isHome = usePathname() === '/';

  return (
    <header className="app-header" data-home={isHome}>
      {!isHome && (
        <Link href="/" className="app-header__home" aria-label={t('home')}>
          <Wordmark as="p" className="app-header__wordmark" />
        </Link>
      )}
      <div className="app-header__tools" role="group" aria-label={t('tools')}>
        <MotionToggle />
        <LanguageSwitch />
      </div>
    </header>
  );
}
