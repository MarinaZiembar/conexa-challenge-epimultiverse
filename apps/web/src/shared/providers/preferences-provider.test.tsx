import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { mockMatchMedia } from '../../../test/match-media';
import { PreferencesProvider, usePreferences } from './preferences-provider';

const wrapper = ({ children }: { children: ReactNode }) => (
  <PreferencesProvider>{children}</PreferencesProvider>
);

beforeEach(() => localStorage.clear());

describe('PreferencesProvider', () => {
  it('starts from the system reduced motion preference', () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => usePreferences(), { wrapper });
    expect(result.current.reducedMotion).toBe(true);
    expect(result.current.systemReducedMotion).toBe(true);
  });

  it('follows changes of the system preference', () => {
    const media = mockMatchMedia(false);
    const { result } = renderHook(() => usePreferences(), { wrapper });
    expect(result.current.reducedMotion).toBe(false);

    act(() => media.change(true));
    expect(result.current.reducedMotion).toBe(true);
  });

  it('lets the user override the system preference and persists it', () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => usePreferences(), { wrapper });

    act(() => result.current.setReducedMotion(false));
    expect(result.current.reducedMotion).toBe(false);
    expect(localStorage.getItem('epimultiverse-reduced-motion')).toBe('no-preference');

    act(() => result.current.setReducedMotion(true));
    expect(result.current.reducedMotion).toBe(true);
  });

  it('marks the document so the styles can stop the motion', () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => usePreferences(), { wrapper });
    expect(document.documentElement).toHaveAttribute('data-reduced-motion', 'false');

    act(() => result.current.setReducedMotion(true));
    expect(document.documentElement).toHaveAttribute('data-reduced-motion', 'true');
  });

  it('goes back to the system preference when the override is removed', () => {
    mockMatchMedia(false);
    localStorage.setItem('epimultiverse-reduced-motion', 'reduce');
    const { result } = renderHook(() => usePreferences(), { wrapper });
    expect(result.current.reducedMotion).toBe(true);

    act(() => result.current.setReducedMotion(null));
    expect(result.current.reducedMotion).toBe(false);
    expect(localStorage.getItem('epimultiverse-reduced-motion')).toBeNull();
  });

  it('throws a clear error outside the provider', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => usePreferences())).toThrow(
      'usePreferences must be used within a PreferencesProvider',
    );
    jest.restoreAllMocks();
  });
});
