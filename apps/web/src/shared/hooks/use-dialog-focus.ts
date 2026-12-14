import { useEffect, type RefObject } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

function trapTab(container: HTMLElement, event: KeyboardEvent) {
  const items = [...container.querySelectorAll<HTMLElement>(FOCUSABLE)];
  const first = items[0];
  const last = items.at(-1);

  if (!first || !last) {
    event.preventDefault();
    return;
  }
  if (
    event.shiftKey &&
    (document.activeElement === first || document.activeElement === container)
  ) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

export function useDialogFocus(
  ref: RefObject<HTMLElement | null>,
  fallbackIds: string[],
  initialFocusRef?: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const container = ref.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    (initialFocusRef?.current ?? container)?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && container) {
        trapTab(container, event);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      const target =
        opener?.isConnected && opener !== document.body
          ? opener
          : fallbackIds
              .map((id) => document.getElementById(id))
              .find((element) => element !== null);
      target?.focus();
    };
  }, [ref, fallbackIds, initialFocusRef]);
}
