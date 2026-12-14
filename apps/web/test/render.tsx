import { render as rtlRender, type RenderOptions } from '@testing-library/react';
import type { ComponentType, ReactElement, ReactNode } from 'react';
import { IntlProvider } from './intl';
import type { Locale } from '@/i18n/routing';

type Options = Omit<RenderOptions, 'wrapper'> & {
  locale?: Locale;
  wrapper?: ComponentType<{ children: ReactNode }>;
};

export function render(
  ui: ReactElement,
  { locale = 'es', wrapper: Inner, ...options }: Options = {},
) {
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <IntlProvider locale={locale}>{Inner ? <Inner>{children}</Inner> : children}</IntlProvider>
    );
  }

  return rtlRender(ui, { wrapper: Wrapper, ...options });
}
