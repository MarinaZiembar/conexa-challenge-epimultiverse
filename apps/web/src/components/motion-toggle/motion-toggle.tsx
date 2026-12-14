'use client';

import { useTranslations } from 'next-intl';
import { usePreferences } from '@/shared/providers/preferences-provider';
import './motion-toggle.styles.css';

export function MotionToggle() {
  const t = useTranslations('motion');
  const { reducedMotion, setReducedMotion } = usePreferences();

  return (
    <button
      type="button"
      className="motion-toggle"
      aria-pressed={reducedMotion}
      onClick={() => setReducedMotion(!reducedMotion)}
    >
      <span className="motion-toggle__track" aria-hidden="true">
        <span className="motion-toggle__thumb" />
      </span>
      <span className="motion-toggle__label">{t('label')}</span>
    </button>
  );
}
