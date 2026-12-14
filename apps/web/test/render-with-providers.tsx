import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { IntlProvider } from './intl';
import { mockViewport } from './match-media';
import { createTestQueryClient } from './render-with-query';
import { resetStores } from './reset-stores';
import type { Character } from '@/features/characters';
import type { Locale } from '@/i18n/routing';
import { NetworkStatusProvider } from '@/shared/providers/network-status-provider';
import { PreferencesProvider } from '@/shared/providers/preferences-provider';
import { useSelectionStore } from '@/store/selection.store';

type Options = Omit<RenderOptions, 'wrapper'> & {
  locale?: Locale;
  queryClient?: QueryClient;
  selection?: { character1?: Character | null; character2?: Character | null };
};

export function renderWithProviders(
  ui: ReactElement,
  { locale = 'es', queryClient = createTestQueryClient(), selection, ...options }: Options = {},
) {
  resetStores();
  if (typeof window.matchMedia !== 'function') {
    mockViewport('desktop');
  }
  if (selection) {
    useSelectionStore.setState(selection);
  }

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <IntlProvider locale={locale}>
          <PreferencesProvider>
            <NetworkStatusProvider>{children}</NetworkStatusProvider>
          </PreferencesProvider>
        </IntlProvider>
      </QueryClientProvider>
    );
  }

  return { queryClient, ...render(ui, { wrapper: Wrapper, ...options }) };
}
