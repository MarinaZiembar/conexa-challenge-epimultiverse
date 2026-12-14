type Listener = (event: MediaQueryListEvent) => void;

export function mockMatchMedia(initial: boolean) {
  let matches = initial;
  const listeners = new Set<Listener>();

  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    get matches() {
      return matches;
    },
    media: query,
    addEventListener: (_: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
  }));

  return {
    change(next: boolean) {
      matches = next;
      listeners.forEach((listener) => listener({ matches } as MediaQueryListEvent));
    },
  };
}

export function mockViewport(viewport: 'desktop' | 'mobile', { reducedMotion = false } = {}) {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: query.includes('reduced-motion') ? reducedMotion : viewport === 'desktop',
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}
