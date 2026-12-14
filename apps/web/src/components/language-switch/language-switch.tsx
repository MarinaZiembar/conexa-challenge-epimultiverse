'use client';

import { VisuallyHidden } from '@epimultiverse/ui';
import { useLocale, useTranslations } from 'next-intl';
import { Fragment, useEffect } from 'react';
import { finishLocaleTransition, withViewTransition } from './view-transition';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { prefersReducedMotion } from '@/shared/hooks/use-animated-number';
import './language-switch.styles.css';

export function LanguageSwitch() {
  const t = useTranslations('language');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => finishLocaleTransition(), [locale]);

  const change = (next: Locale) => {
    if (next === locale) {
      return;
    }
    const navigate = () => router.replace(pathname, { locale: next, scroll: false });
    if (prefersReducedMotion()) {
      navigate();
      return;
    }
    withViewTransition(navigate);
  };

  return (
    <div className="language-switch" role="group" aria-label={t('label')}>
      {routing.locales.map((option, index) => (
        <Fragment key={option}>
          {index > 0 && (
            <span className="language-switch__separator" aria-hidden="true">
              |
            </span>
          )}
          <button
            type="button"
            lang={option}
            aria-pressed={option === locale}
            className="language-switch__option"
            onClick={() => change(option)}
          >
            {option.toUpperCase()}
            <VisuallyHidden> {t(option)}</VisuallyHidden>
          </button>
        </Fragment>
      ))}
    </div>
  );
}
