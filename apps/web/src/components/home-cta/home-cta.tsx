'use client';

import { useTranslations } from 'next-intl';
import type { MouseEvent } from 'react';
import { Link } from '@/i18n/navigation';
import { usePreferences } from '@/shared/providers/preferences-provider';
import { useExperienceStore } from '@/store/experience.store';
import './home-cta.styles.css';

const isModified = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

export function HomeCta({ className }: { className: string }) {
  const t = useTranslations('home');
  const { reducedMotion } = usePreferences();
  const sceneReady = useExperienceStore((state) => state.sceneReady);

  const enter = (event: MouseEvent<HTMLAnchorElement>) => {
    if (reducedMotion || !sceneReady || isModified(event)) {
      return;
    }
    if (useExperienceStore.getState().startEnter()) {
      event.preventDefault();
    }
  };

  return (
    <Link href="/compare" className={`home-cta ${className}`} onClick={enter}>
      {t('start')}
      <span aria-hidden="true">→</span>
    </Link>
  );
}
