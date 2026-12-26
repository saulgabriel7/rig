import React from 'react';
import type { StatusModalState, StatusToastItem } from '@/components/StatusFeedback';

const MODAL_COOLDOWN_MS = 800;
const TOAST_DEDUPE_MS = 1000;
const TOAST_DURATION_MS = 2800;
const TOAST_EXIT_MS = 160;

export function useNotifications() {
  const [statusModal, setStatusModal] = React.useState<StatusModalState | null>(null);
  const [toasts, setToasts] = React.useState<StatusToastItem[]>([]);

  const toastIdRef = React.useRef(0);
  const toastTimersRef = React.useRef<Map<number, number>>(new Map());
  const lastToastRef = React.useRef<{ key: string; timestamp: number; id: number } | null>(null);
  const lastStatusModalRef = React.useRef(0);
  const statusModalOpenRef = React.useRef(false);

  React.useEffect(() => {
    statusModalOpenRef.current = statusModal !== null;
  }, [statusModal]);

  React.useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const clearAllToastTimers = React.useCallback(() => {
    for (const timer of toastTimersRef.current.values()) {
      window.clearTimeout(timer);
    }
    toastTimersRef.current.clear();
  }, []);

  const dismissToast = React.useCallback((id: number) => {
    const existingTimer = toastTimersRef.current.get(id);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      toastTimersRef.current.delete(id);
    }

    setToasts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, leaving: true } : item)),
    );

    const exitTimer = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      if (lastToastRef.current?.id === id) {
        lastToastRef.current = null;
      }
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, TOAST_EXIT_MS);
    toastTimersRef.current.set(id, exitTimer);
  }, []);

  const pushToast = React.useCallback(
    (toast: Omit<StatusToastItem, 'id'>) => {
      const now = Date.now();
      const key = `${toast.title}::${toast.detail ?? ''}`;
      const previous = lastToastRef.current;

      if (previous && previous.key === key && now - previous.timestamp < TOAST_DEDUPE_MS) {
        lastToastRef.current = { ...previous, timestamp: now };
        const existingTimer = toastTimersRef.current.get(previous.id);
        if (existingTimer !== undefined) {
          window.clearTimeout(existingTimer);
        }
        setToasts((prev) =>
          prev.map((item) =>
            item.id === previous.id ? { ...item, leaving: false } : item,
          ),
        );
        const nextTimer = window.setTimeout(() => {
          dismissToast(previous.id);
        }, TOAST_DURATION_MS);
        toastTimersRef.current.set(previous.id, nextTimer);
        return;
      }

      clearAllToastTimers();

      const id = ++toastIdRef.current;
      lastToastRef.current = { key, timestamp: now, id };
      setToasts([{ ...toast, id, leaving: false }]);

      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, TOAST_DURATION_MS);
      toastTimersRef.current.set(id, timer);
    },
    [clearAllToastTimers, dismissToast],
  );

  const openStatusModal = React.useCallback((nextModal: StatusModalState) => {
    const now = Date.now();
    if (now - lastStatusModalRef.current < MODAL_COOLDOWN_MS) return;
    lastStatusModalRef.current = now;
    statusModalOpenRef.current = true;
    setStatusModal(nextModal);
  }, []);

  const closeStatusModal = React.useCallback(() => {
    statusModalOpenRef.current = false;
    setStatusModal(null);
  }, []);

  return {
    statusModal,
    statusModalOpenRef,
    openStatusModal,
    closeStatusModal,
    toasts,
    pushToast,
    dismissToast,
  };
}
