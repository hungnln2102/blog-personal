import { useLayoutEffect } from 'react';

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'input:not([hidden]):not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  'a[href]',
  '[tabindex="0"]',
].join(',');

export function useFocusTrap(isActive) {
  useLayoutEffect(() => {
    if (!isActive) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const getModal = () => {
      const dialogs = document.querySelectorAll('[role="dialog"]');
      return dialogs.length ? dialogs[dialogs.length - 1] : null;
    };

    const getTargets = (modal) =>
      Array.from(modal.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => el.getClientRects().length > 0
      );

    const modal = getModal();
    if (modal) {
      const initialTargets = getTargets(modal);
      if (!modal.contains(document.activeElement)) {
        initialTargets[0]?.focus();
      }
    }

    const handleKeyDown = (event) => {
      if (event.key !== 'Tab') return;
      const currentModal = getModal();
      if (!currentModal) return;

      const items = getTargets(currentModal);
      if (!items.length) {
        event.preventDefault();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !currentModal.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !currentModal.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
  }, [isActive]);
}
