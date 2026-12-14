'use client';

import { useEffect, type ReactNode } from 'react';
import { PortalCanvas } from '../portal-canvas';
import { usePreferences } from '@/shared/providers/preferences-provider';
import { measureWindow, TRANSITION, useExperienceStore } from '@/store/experience.store';
import { useBothSelected } from '@/store/selection.store';
import './app-window.styles.css';

export const APP_WINDOW_ID = 'app-window';

function useArrival() {
  useEffect(() => {
    const experience = useExperienceStore.getState();
    const element = document.getElementById(APP_WINDOW_ID);
    if (experience.cover !== 'full' || !element) {
      experience.hideCover();
      experience.setPhase('app');
      return;
    }
    experience.revealWindow(measureWindow(element));
    const timer = setTimeout(() => {
      useExperienceStore.getState().fadeCover();
      useExperienceStore.getState().setPhase('app');
    }, TRANSITION.reveal + 50);
    return () => clearTimeout(timer);
  }, []);
}

export function AppWindow({ children }: { children: ReactNode }) {
  const { reducedMotion } = usePreferences();
  const bothSelected = useBothSelected();

  useArrival();

  return (
    <div id={APP_WINDOW_ID} className="app-window">
      <PortalCanvas
        className="app-window__background"
        palette="window"
        glow={bothSelected ? 1 : 0}
        animate={!reducedMotion}
        fps={30}
        speed={0.6}
        resolution={0.4}
      />
      <div className="app-window__content">{children}</div>
    </div>
  );
}
