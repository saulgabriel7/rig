import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle } from 'lucide-react';
import { useOverlay } from '@/hooks/useOverlay';

interface UnsavedDraftModalProps {
  open: boolean;
  onKeepEditing: () => void;
  onDiscardAndLeave: () => void;
}

export function UnsavedDraftModal({
  open,
  onKeepEditing,
  onDiscardAndLeave,
}: UnsavedDraftModalProps) {
  const keepEditingRef = React.useRef<HTMLButtonElement>(null);

  useOverlay({
    open,
    onClose: onKeepEditing,
    initialFocusRef: keepEditingRef,
  });

  return (
    <AnimatePresence>
      {open && (
        <div
          key="unsaved-draft-modal"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rig-unsaved-draft-title"
          aria-describedby="rig-unsaved-draft-desc"
        >
          <motion.div
            onClick={onKeepEditing}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ type: 'spring', stiffness: 460, damping: 34, mass: 0.85 }}
            className="relative z-10 w-full max-w-[400px] rounded-[12px] border border-[var(--border-command)] bg-[var(--surface-elevated)] p-6 shadow-[var(--shadow-elevated)]"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--badge-bg)] text-[var(--badge-text)]">
                <AlertCircle className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <h2
                  id="rig-unsaved-draft-title"
                  className="text-[15px] font-semibold tracking-tight text-[var(--text-hero)]"
                >
                  Você tem alterações não salvas no editor
                </h2>
                <p
                  id="rig-unsaved-draft-desc"
                  className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-muted)]"
                >
                  Se sair agora, o rascunho atual será descartado.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                onClick={onDiscardAndLeave}
                className="inline-flex items-center justify-center rounded-[8px] border border-[var(--border)] bg-transparent px-3.5 py-2 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)] cursor-pointer"
              >
                Sair sem salvar
              </button>
              <button
                ref={keepEditingRef}
                type="button"
                onClick={onKeepEditing}
                className="inline-flex items-center justify-center rounded-[8px] bg-[var(--primary)] px-3.5 py-2 text-[12px] font-medium text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)] cursor-pointer"
              >
                Continuar editando
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
