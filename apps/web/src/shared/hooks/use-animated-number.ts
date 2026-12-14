import { useEffect, useRef, useState } from 'react';

export const COUNTER_DURATION = 300;

export const prefersReducedMotion = () => {
  if (typeof document === 'undefined') {
    return true;
  }
  const flag = document.documentElement.dataset.reducedMotion;
  if (flag) {
    return flag === 'true';
  }
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
};

export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

export function interpolate(from: number, to: number, progress: number) {
  return Math.round(from + (to - from) * easeOutCubic(Math.min(1, Math.max(0, progress))));
}

export function useAnimatedNumber(value: number, duration = COUNTER_DURATION) {
  const [displayed, setDisplayed] = useState(value);
  const shown = useRef(value);

  useEffect(() => {
    const from = shown.current;
    if (from === value) {
      return;
    }
    if (prefersReducedMotion()) {
      shown.current = value;
      setDisplayed(value);
      return;
    }
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = (now - start) / duration;
      shown.current = interpolate(from, value, progress);
      setDisplayed(shown.current);
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return displayed;
}
