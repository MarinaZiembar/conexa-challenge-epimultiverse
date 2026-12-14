'use client';

import { useTranslations } from 'next-intl';
import type { MouseEvent } from 'react';
import { APP_WINDOW_ID } from '../app-window';
import { LanguageSwitch } from '../language-switch';
import { MotionToggle } from '../motion-toggle';
import { Wordmark } from '../wordmark';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { usePreferences } from '@/shared/providers/preferences-provider';
import { measureWindow, TRANSITION, useExperienceStore } from '@/store/experience.store';
import './app-header.styles.css';

const isModified = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

export function AppHeader() {
  const t = useTranslations('header');
  const isHome = usePathname() === '/';
  const router = useRouter();
  const { reducedMotion } = usePreferences();

  const leave = (event: MouseEvent<HTMLAnchorElement>) => {
    const element = document.getElementById(APP_WINDOW_ID);
    if (reducedMotion || !element || isModified(event)) {
      return;
    }
    event.preventDefault();
    if (!useExperienceStore.getState().startLeave(measureWindow(element))) {
      return;
    }
    requestAnimationFrame(() => useExperienceStore.getState().expandCover());
    setTimeout(() => router.push('/'), TRANSITION.reveal);
  };

  return (
    <header className={isHome ? 'app-header experience-fade' : 'app-header'} data-home={isHome}>
      {!isHome && (
        <Link href="/" className="app-header__home" aria-label={t('home')} onClick={leave}>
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
