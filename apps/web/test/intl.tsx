import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import en from '../src/i18n/messages/en.json';
import es from '../src/i18n/messages/es.json';
import { TIME_ZONE } from '@/i18n/request';
import type { Locale } from '@/i18n/routing';

const MESSAGES = { es, en };

export function IntlProvider({
  locale = 'es',
  children,
}: {
  locale?: Locale;
  children: ReactNode;
}) {
  return (
    <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]} timeZone={TIME_ZONE}>
      {children}
    </NextIntlClientProvider>
  );
}
