import type React from 'react';

interface InlineConfirmProps {
  confirming: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmClassName?: string;
  children: React.ReactNode;
}

export function InlineConfirm({
  confirming,
  onConfirm,
  onCancel,
  confirmLabel = 'Excluir',
  cancelLabel = 'Não',
  confirmClassName = 'bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]',
  children,
}: InlineConfirmProps) {
  if (!confirming) return <>{children}</>;

  return (
    <div className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-1">
      <button
        type="button"
        onClick={onConfirm}
        className={[
          'rounded-[5px] px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer',
          confirmClassName,
        ].join(' ')}
      >
        {confirmLabel}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-hero)] cursor-pointer"
      >
        {cancelLabel}
      </button>
    </div>
  );
}
