'use client';

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';

type NetworkStatus = {
  isOnline: boolean;
};

const NetworkStatusContext = createContext<NetworkStatus | null>(null);

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

const getSnapshot = () => navigator.onLine;
const getServerSnapshot = () => true;

export function NetworkStatusProvider({ children }: { children: ReactNode }) {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const value = useMemo(() => ({ isOnline }), [isOnline]);

  return <NetworkStatusContext.Provider value={value}>{children}</NetworkStatusContext.Provider>;
}

export function useNetworkStatus() {
  const context = useContext(NetworkStatusContext);

  if (!context) {
    throw new Error('useNetworkStatus must be used within a NetworkStatusProvider');
  }

  return context;
}
