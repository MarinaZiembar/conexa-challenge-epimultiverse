import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { toHaveNoViolations } from 'jest-axe';
import { server } from './test/msw/server';
import { resetStores } from './test/reset-stores';

class ObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

for (const name of ['IntersectionObserver', 'ResizeObserver'] as const) {
  if (!(name in window)) {
    Object.defineProperty(window, name, {
      writable: true,
      configurable: true,
      value: ObserverMock,
    });
  }
}

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetStores();
});
afterAll(() => server.close());

expect.extend(toHaveNoViolations);
