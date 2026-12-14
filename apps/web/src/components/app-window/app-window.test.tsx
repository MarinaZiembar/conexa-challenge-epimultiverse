import { act, render, screen } from '@testing-library/react';
import { AppWindow } from './app-window';
import { TRANSITION, useExperienceStore } from '@/store/experience.store';

jest.mock('@/shared/providers/preferences-provider', () => ({
  usePreferences: () => ({ reducedMotion: false }),
}));

beforeEach(() => {
  jest.useFakeTimers();
  useExperienceStore.setState({ phase: 'home', cover: 'hidden', rect: null });
});

afterEach(() => jest.useRealTimers());

describe('AppWindow', () => {
  it('wraps the content with a decorative animated background', () => {
    render(<AppWindow>contenido</AppWindow>);
    expect(screen.getByText('contenido')).toBeInTheDocument();
    expect(screen.getByTestId('portal-canvas')).toHaveAttribute('aria-hidden', 'true');
    expect(useExperienceStore.getState().phase).toBe('app');
  });

  it('shrinks the portal cover into the window when arriving from the home', () => {
    useExperienceStore.setState({ phase: 'entering', cover: 'full' });
    render(<AppWindow>contenido</AppWindow>);
    expect(useExperienceStore.getState().cover).toBe('window');
    act(() => jest.advanceTimersByTime(TRANSITION.reveal + 50));
    expect(useExperienceStore.getState()).toMatchObject({ phase: 'app', cover: 'fading' });
  });
});
