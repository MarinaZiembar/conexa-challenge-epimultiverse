export const VIEW_TRANSITION_TIMEOUT = 1500;

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void>) => unknown;
};

let release: (() => void) | null = null;

export function finishLocaleTransition() {
  release?.();
  release = null;
}

export function withViewTransition(navigate: () => void) {
  const doc = document as ViewTransitionDocument;
  if (typeof doc.startViewTransition !== 'function') {
    navigate();
    return;
  }
  doc.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        const timer = setTimeout(finishLocaleTransition, VIEW_TRANSITION_TIMEOUT);
        release = () => {
          clearTimeout(timer);
          resolve();
        };
        navigate();
      }),
  );
}
