import { act, renderHook } from '@testing-library/react';
import { mockMatchMedia } from '../../../test/match-media';
import { useIsDesktop, useMediaQuery } from './use-media-query';

describe('useMediaQuery', () => {
  it('uses the fallback when matchMedia is not available', () => {
    const original = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    const { result } = renderHook(() => useMediaQuery('(min-width: 1px)', true));
    expect(result.current).toBe(true);
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: original,
    });
  });

  it('follows the media query', () => {
    const media = mockMatchMedia(false);
    const { result } = renderHook(() => useIsDesktop());
    expect(result.current).toBe(false);

    act(() => media.change(true));
    expect(result.current).toBe(true);
  });
});
