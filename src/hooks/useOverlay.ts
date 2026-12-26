import React from 'react';

interface UseOverlayOptions {
  open: boolean;
  onClose: () => void;
  lockScroll?: boolean;
  closeOnEscape?: boolean;
  closeOnEnter?: boolean;
  restoreFocus?: boolean;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

let activeScrollLocks = 0;
let previousBodyOverflow = '';
let nextOverlayId = 0;
const overlayStack: number[] = [];

function pushOverlay(id: number) {
  overlayStack.push(id);
}

function removeOverlay(id: number) {
  const index = overlayStack.lastIndexOf(id);
  if (index !== -1) {
    overlayStack.splice(index, 1);
  }
}

function isTopOverlay(id: number): boolean {
  return overlayStack[overlayStack.length - 1] === id;
}

function acquireScrollLock() {
  if (activeScrollLocks === 0) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  activeScrollLocks += 1;
}

function releaseScrollLock() {
  activeScrollLocks = Math.max(0, activeScrollLocks - 1);
  if (activeScrollLocks === 0) {
    document.body.style.overflow = previousBodyOverflow;
    previousBodyOverflow = '';
  }
}

export function useOverlay({
  open,
  onClose,
  lockScroll = true,
  closeOnEscape = true,
  closeOnEnter = false,
  restoreFocus = true,
  initialFocusRef,
}: UseOverlayOptions) {
  const onCloseRef = React.useRef(onClose);

  React.useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  React.useEffect(() => {
    if (!open) return;

    const overlayId = ++nextOverlayId;
    pushOverlay(overlayId);

    const previouslyFocused =
      restoreFocus && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    if (initialFocusRef) {
      requestAnimationFrame(() => initialFocusRef.current?.focus());
    }

    if (lockScroll) {
      acquireScrollLock();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isTopOverlay(overlayId)) return;
      if (closeOnEscape && event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
      } else if (closeOnEnter && event.key === 'Enter') {
        event.preventDefault();
        onCloseRef.current();
      }
    };

    if (closeOnEscape || closeOnEnter) {
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      removeOverlay(overlayId);
      if (lockScroll) {
        releaseScrollLock();
      }
      if (closeOnEscape || closeOnEnter) {
        window.removeEventListener('keydown', handleKeyDown);
      }
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [open, lockScroll, closeOnEscape, closeOnEnter, restoreFocus, initialFocusRef]);
}
