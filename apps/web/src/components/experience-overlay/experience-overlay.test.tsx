import { act, render, screen } from '@testing-library/react';
import { ExperienceOverlay, FULL_CLIP, windowClip } from './experience-overlay';
import { TRANSITION, useExperienceStore } from '@/store/experience.store';

jest.mock('@/shared/providers/preferences-provider', () => ({
  usePreferences: () => ({ reducedMotion: false }),
}));

beforeEach(() => {
  jest.useFakeTimers();
  useExperienceStore.setState({ phase: 'home', cover: 'hidden', rect: null });
});

afterEach(() => jest.useRealTimers());

describe('ExperienceOverlay', () => {
  it('builds the window clip-path', () => {
    expect(windowClip({ top: 1, right: 2, bottom: 3, left: 4, radius: 5 })).toBe(
      'inset(1px 2px 3px 4px round 5px)',
    );
    expect(FULL_CLIP).toBe('inset(0px 0px 0px 0px round 0px)');
  });

  it('renders nothing while hidden and mirrors the phase on the html element', () => {
    render(<ExperienceOverlay />);
    expect(screen.queryByTestId('experience-overlay')).not.toBeInTheDocument();
    act(() => useExperienceStore.getState().setPhase('entering'));
    expect(document.documentElement.dataset.experience).toBe('entering');
  });

  it('covers the screen with a decorative layer and fades it away', () => {
    render(<ExperienceOverlay />);
    act(() => useExperienceStore.getState().coverScreen());
    const overlay = screen.getByTestId('experience-overlay');
    expect(overlay).toHaveAttribute('aria-hidden', 'true');
    expect(overlay).toHaveAttribute('data-cover', 'full');

    act(() => useExperienceStore.getState().fadeCover());
    act(() => jest.advanceTimersByTime(TRANSITION.fade));
    expect(useExperienceStore.getState().cover).toBe('hidden');
    expect(screen.queryByTestId('experience-overlay')).not.toBeInTheDocument();
  });
});
