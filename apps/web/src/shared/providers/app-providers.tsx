'use client';

import { useEffect, type ReactNode } from 'react';
import { NetworkStatusProvider } from './network-status-provider';
import { PreferencesProvider } from './preferences-provider';
import { QueryProvider } from './query-provider';
import { useSelectionStore } from '@/store/selection.store';

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    void useSelectionStore.persist.rehydrate();
  }, []);

  return (
    <QueryProvider>
      <PreferencesProvider>
        <NetworkStatusProvider>{children}</NetworkStatusProvider>
      </PreferencesProvider>
    </QueryProvider>
  );
}
