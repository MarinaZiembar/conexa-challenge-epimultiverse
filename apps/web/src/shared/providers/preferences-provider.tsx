'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

type MotionOverride = 'reduce' | 'no-preference';

type Preferences = {
  reducedMotion: boolean;
  systemReducedMotion: boolean;
  setReducedMotion: (value: boolean | null) => void;
};

const MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const STORAGE_KEY = 'epimultiverse-reduced-motion';
const listeners = new Set<() => void>();

const PreferencesContext = createContext<Preferences | null>(null);

function subscribeSystemMotion(onChange: () => void) {
  const media = window.matchMedia(MOTION_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function getSystemMotion() {
  return window.matchMedia(MOTION_QUERY).matches;
}

function subscribeOverride(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

function readOverride(): MotionOverride | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'reduce' || value === 'no-preference' ? value : null;
  } catch {
    return null;
  }
}

function writeOverride(value: boolean | null) {
  try {
    if (value === null) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, value ? 'reduce' : 'no-preference');
    }
  } finally {
    listeners.forEach((listener) => listener());
  }
}

const getServerFalse = () => false;
const getServerNull = () => null;

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const systemReducedMotion = useSyncExternalStore(
    subscribeSystemMotion,
    getSystemMotion,
    getServerFalse,
  );
  const override = useSyncExternalStore(subscribeOverride, readOverride, getServerNull);

  const value = useMemo<Preferences>(
    () => ({
      reducedMotion: override ? override === 'reduce' : systemReducedMotion,
      systemReducedMotion,
      setReducedMotion: writeOverride,
    }),
    [override, systemReducedMotion],
  );

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(value.reducedMotion);
  }, [value.reducedMotion]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);

  if (!context) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }

  return context;
}
