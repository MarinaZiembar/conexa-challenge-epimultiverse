import { act, renderHook } from '@testing-library/react';
import { mockMatchMedia } from '../../../test/match-media';
import {
  easeOutCubic,
  interpolate,
  prefersReducedMotion,
  useAnimatedNumber,
} from './use-animated-number';

afterEach(() => {
  delete document.documentElement.dataset.reducedMotion;
  jest.useRealTimers();
});

describe('useAnimatedNumber', () => {
  it('interpolates with an ease out curve', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(interpolate(0, 10, 0.5)).toBe(9);
    expect(interpolate(10, 0, 2)).toBe(0);
  });

  it('reads the reduced motion preference from the toggle first', () => {
    mockMatchMedia(false);
    expect(prefersReducedMotion()).toBe(false);
    document.documentElement.dataset.reducedMotion = 'true';
    expect(prefersReducedMotion()).toBe(true);
  });

  it('shows the first value right away and counts to new values', () => {
    jest.useFakeTimers();
    mockMatchMedia(false);
    const { result, rerender } = renderHook(({ value }) => useAnimatedNumber(value), {
      initialProps: { value: 2 },
    });
    expect(result.current).toBe(2);
    rerender({ value: 12 });
    expect(result.current).toBe(2);
    act(() => jest.advanceTimersByTime(400));
    expect(result.current).toBe(12);
  });

  it('jumps to the new value with reduced motion', () => {
    document.documentElement.dataset.reducedMotion = 'true';
    const { result, rerender } = renderHook(({ value }) => useAnimatedNumber(value), {
      initialProps: { value: 2 },
    });
    rerender({ value: 12 });
    expect(result.current).toBe(12);
  });
});
