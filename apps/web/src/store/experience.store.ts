import { create } from 'zustand';

export type ExperiencePhase = 'home' | 'entering' | 'app' | 'leaving';
export type CoverState = 'hidden' | 'full' | 'window' | 'fading';

export type WindowRect = {
  top: number;
  right: number;
  bottom: number;
  left: number;
  radius: number;
};

type ExperienceState = {
  phase: ExperiencePhase;
  cover: CoverState;
  rect: WindowRect | null;
  sceneReady: boolean;
  setSceneReady: (ready: boolean) => void;
  setPhase: (phase: ExperiencePhase) => void;
  startEnter: () => boolean;
  coverScreen: () => void;
  revealWindow: (rect: WindowRect) => void;
  startLeave: (rect: WindowRect) => boolean;
  expandCover: () => void;
  fadeCover: () => void;
  hideCover: () => void;
};

export const TRANSITION = {
  fadeText: 400,
  zoom: 1800,
  reveal: 700,
  fade: 500,
} as const;

const isBusy = (phase: ExperiencePhase) => phase === 'entering' || phase === 'leaving';

export const useExperienceStore = create<ExperienceState>()((set, get) => ({
  phase: 'home',
  cover: 'hidden',
  rect: null,
  sceneReady: false,
  setSceneReady: (sceneReady) => set({ sceneReady }),
  setPhase: (phase) => set({ phase }),
  startEnter: () => {
    if (isBusy(get().phase)) {
      return false;
    }
    set({ phase: 'entering' });
    return true;
  },
  coverScreen: () => set({ cover: 'full' }),
  revealWindow: (rect) => set({ cover: 'window', rect }),
  startLeave: (rect) => {
    if (isBusy(get().phase)) {
      return false;
    }
    set({ phase: 'leaving', cover: 'window', rect });
    return true;
  },
  expandCover: () => set({ cover: 'full' }),
  fadeCover: () => set({ cover: 'fading' }),
  hideCover: () => set({ cover: 'hidden', rect: null }),
}));

export const useExperiencePhase = () => useExperienceStore((state) => state.phase);
export const useIsTransitioning = () => useExperienceStore((state) => isBusy(state.phase));

export function measureWindow(element: Element): WindowRect {
  const box = element.getBoundingClientRect();
  const radius = Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
  return {
    top: box.top,
    right: window.innerWidth - box.right,
    bottom: window.innerHeight - box.bottom,
    left: box.left,
    radius,
  };
}
