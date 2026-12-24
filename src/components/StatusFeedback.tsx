import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Layers,
  RotateCcw,
  Terminal,
  X,
} from 'lucide-react';

export interface StatusModalState {
  title: string;
  description: string;
  badge?: string;
  tone?: 'success' | 'neutral' | 'error';
}

export interface StatusToastItem {
  id: number;
  title: string;
  detail?: string;
  icon?: 'check' | 'layers' | 'terminal' | 'reset' | 'error';
  leaving?: boolean;
}

interface StatusFeedbackProps {
  modal: StatusModalState | null;
  onCloseModal: () => void;
  toasts: StatusToastItem[];
  onDismissToast: (id: number) => void;
}

export function StatusFeedback({
  modal,
  onCloseModal,
  toasts,
  onDismissToast,
}: StatusFeedbackProps) {
  const onCloseModalRef = React.useRef(onCloseModal);

  React.useEffect(() => {
    onCloseModalRef.current = onCloseModal;
  }, [onCloseModal]);

  React.useEffect(() => {
    if (!modal) return;

    const timer = window.setTimeout(() => {
      onCloseModalRef.current();
    }, 2400);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter') {
        event.preventDefault();
        onCloseModalRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [modal]);

  const renderToastIcon = (icon: StatusToastItem['icon']) => {
    switch (icon) {
      case 'layers':
        return <Layers className="h-3.5 w-3.5 shrink-0 text-[var(--text-hero)]" strokeWidth={1.75} />;
      case 'terminal':
        return <Terminal className="h-3.5 w-3.5 shrink-0 text-[var(--text-hero)]" strokeWidth={1.75} />;
      case 'reset':
        return <RotateCcw className="h-3.5 w-3.5 shrink-0 text-[var(--text-hero)]" strokeWidth={1.75} />;
      case 'error':
        return <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[var(--text-hero)]" strokeWidth={1.75} />;
      default:
        return <Check className="h-3.5 w-3.5 shrink-0 text-[var(--text-hero)]" strokeWidth={2} />;
    }
  };

  return (
    <>
      {/* Centered Status Modal (e.g., "Stack copiada") */}
      <AnimatePresence>
        {modal && (
          <div
            key="status-modal"
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            role="status"
            aria-live="polite"
          >
            <motion.div
              onClick={onCloseModal}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-black/45 dark:bg-black/65 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ type: 'spring', stiffness: 460, damping: 34, mass: 0.85 }}
              className="relative z-10 w-full max-w-[360px] rounded-[12px] border border-[var(--border-command)] bg-[var(--surface-elevated)] p-6 text-center shadow-[var(--shadow-elevated)]"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--primary)] text-[var(--primary-fg)]">
                {modal.tone === 'error' ? (
                  <AlertCircle className="h-5 w-5" strokeWidth={2} />
                ) : (
                  <Check className="h-5 w-5" strokeWidth={2.25} />
                )}
              </div>

              {modal.badge && (
                <span className="mt-3.5 inline-flex items-center rounded-full bg-[var(--badge-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--badge-text)]">
                  {modal.badge}
                </span>
              )}

              <h3 className="mt-2.5 text-[18px] font-semibold tracking-tight text-[var(--text-hero)]">
                {modal.title}
              </h3>

              <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-muted)]">
                {modal.description}
              </p>

              <button
                type="button"
                onClick={onCloseModal}
                className="mt-5 inline-flex w-full items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[12px] font-medium text-[var(--text)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] cursor-pointer"
              >
                Fechar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top-center compact pill Toast */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[55] flex w-[calc(100%-2rem)] max-w-[400px] flex-col items-center pointer-events-none"
        >
          {toasts.slice(-1).map((toast) => (
            <div
              key={toast.id}
              className={[
                'pointer-events-auto inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--border-command)] bg-[var(--surface-elevated)] py-1.5 pl-2 pr-1.5 shadow-[var(--shadow-elevated)]',
                toast.leaving ? 'animate-rig-toast-out' : 'animate-rig-toast-in',
              ].join(' ')}
            >
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--badge-bg)]">
                {renderToastIcon(toast.icon)}
              </span>
              <p className="flex items-baseline gap-1.5 min-w-0 whitespace-nowrap text-[12px] leading-none">
                <span className="shrink-0 font-medium text-[var(--text-muted)]">
                  {toast.title}
                </span>
                {toast.detail && (
                  <span className="truncate max-w-[200px] font-semibold text-[var(--text-hero)]">
                    {toast.detail}
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={() => onDismissToast(toast.id)}
                aria-label="Fechar notificação"
                className="shrink-0 rounded-full p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
              >
                <X className="h-3 w-3" strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
