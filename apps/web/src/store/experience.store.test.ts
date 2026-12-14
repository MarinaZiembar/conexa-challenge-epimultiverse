import { act } from '@testing-library/react';
import { measureWindow, useExperienceStore } from './experience.store';

const rect = { top: 72, right: 24, bottom: 56, left: 24, radius: 40 };

beforeEach(() =>
  useExperienceStore.setState({ phase: 'home', cover: 'hidden', rect: null, sceneReady: false }),
);

describe('experience store', () => {
  it('goes home → entering and ignores clicks during the transition', () => {
    const store = useExperienceStore.getState();
    expect(store.startEnter()).toBe(true);
    expect(useExperienceStore.getState().phase).toBe('entering');
    expect(useExperienceStore.getState().startEnter()).toBe(false);
    expect(useExperienceStore.getState().startLeave(rect)).toBe(false);
  });

  it('covers, reveals the window and hides the cover', () => {
    const store = useExperienceStore.getState();
    act(() => store.coverScreen());
    expect(useExperienceStore.getState().cover).toBe('full');
    act(() => store.revealWindow(rect));
    expect(useExperienceStore.getState()).toMatchObject({ cover: 'window', rect });
    act(() => store.fadeCover());
    expect(useExperienceStore.getState().cover).toBe('fading');
    act(() => store.hideCover());
    expect(useExperienceStore.getState()).toMatchObject({ cover: 'hidden', rect: null });
  });

  it('starts leaving from the window shape', () => {
    useExperienceStore.setState({ phase: 'app' });
    expect(useExperienceStore.getState().startLeave(rect)).toBe(true);
    expect(useExperienceStore.getState()).toMatchObject({
      phase: 'leaving',
      cover: 'window',
      rect,
    });
    useExperienceStore.getState().expandCover();
    expect(useExperienceStore.getState().cover).toBe('full');
  });

  it('measures an element against the viewport', () => {
    const element = document.createElement('div');
    element.style.borderTopLeftRadius = '40px';
    element.getBoundingClientRect = () =>
      ({
        top: 72,
        left: 24,
        right: window.innerWidth - 24,
        bottom: window.innerHeight - 56,
      }) as DOMRect;
    expect(measureWindow(element)).toEqual(rect);
  });
});
