import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { IntlProvider } from '../intl';
import { createTestQueryClient } from '../render-with-query';
import { CompareScreen } from '@/components/compare-screen';
import { LanguageSwitch } from '@/components/language-switch';
import type { Locale } from '@/i18n/routing';
import { NetworkStatusProvider } from '@/shared/providers/network-status-provider';
import { PreferencesProvider } from '@/shared/providers/preferences-provider';
import { useSelectionStore } from '@/store/selection.store';

export const localeChanges: { set: (locale: Locale) => void } = { set: () => undefined };

function Rehydrate() {
  useEffect(() => {
    void useSelectionStore.persist.rehydrate();
  }, []);
  return null;
}

export function AppHarness({ initialLocale = 'es' }: { initialLocale?: Locale }) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [client] = useState(createTestQueryClient);

  useEffect(() => {
    localeChanges.set = setLocale;
  }, []);

  return (
    <QueryClientProvider client={client}>
      <IntlProvider locale={locale}>
        <PreferencesProvider>
          <NetworkStatusProvider>
            <Rehydrate />
            <LanguageSwitch />
            <main>
              <CompareScreen />
            </main>
          </NetworkStatusProvider>
        </PreferencesProvider>
      </IntlProvider>
    </QueryClientProvider>
  );
}
