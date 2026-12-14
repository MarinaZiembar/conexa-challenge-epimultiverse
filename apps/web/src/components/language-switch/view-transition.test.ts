import {
  finishLocaleTransition,
  VIEW_TRANSITION_TIMEOUT,
  withViewTransition,
} from './view-transition';

const mockViewTransitions = (capture: (update: Promise<void>) => void) =>
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    value: (callback: () => Promise<void>) => capture(callback()),
  });

afterEach(() => {
  Reflect.deleteProperty(document, 'startViewTransition');
  jest.useRealTimers();
});

describe('withViewTransition', () => {
  it('navigates directly when the browser has no View Transitions', () => {
    const navigate = jest.fn();
    withViewTransition(navigate);
    expect(navigate).toHaveBeenCalled();
  });

  it('keeps the transition open until the new locale mounts', async () => {
    let update: Promise<void> | undefined;
    mockViewTransitions((promise) => {
      update = promise;
    });
    const navigate = jest.fn();
    withViewTransition(navigate);
    expect(navigate).toHaveBeenCalled();
    finishLocaleTransition();
    await expect(update).resolves.toBeUndefined();
  });

  it('releases the transition if the locale never arrives', async () => {
    jest.useFakeTimers();
    let update: Promise<void> | undefined;
    mockViewTransitions((promise) => {
      update = promise;
    });
    withViewTransition(jest.fn());
    jest.advanceTimersByTime(VIEW_TRANSITION_TIMEOUT);
    await expect(update).resolves.toBeUndefined();
  });
});
