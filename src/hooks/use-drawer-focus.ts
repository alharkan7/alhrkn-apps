import { useEffect, type RefObject } from 'react';

export function useDrawerFocus(
  drawerRef: RefObject<HTMLElement | null>,
  open: boolean,
  close: () => void
) {
  useEffect(() => {
    const drawer = drawerRef.current;
    if (!open || !drawer) return;

    const previous = document.activeElement;
    drawer.querySelector<HTMLElement>('[data-drawer-close]')?.focus();

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      close();
    }

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      if (previous instanceof HTMLElement && (drawer.contains(document.activeElement) || document.activeElement === document.body)) {
        previous.focus();
      }
    };
  }, [drawerRef, open, close]);
}
