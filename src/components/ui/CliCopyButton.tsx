import React from 'react';
import { Check, Terminal } from 'lucide-react';
import { copyToClipboard } from '@/lib/hub';
import type { StatusToastItem } from '../StatusFeedback';

interface CliCopyButtonProps {
  command: string;
  onNotify?: (toast: Omit<StatusToastItem, 'id'>) => void;
  className?: string;
}

export function CliCopyButton({
  command,
  onNotify,
  className = '',
}: CliCopyButtonProps) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const ok = await copyToClipboard(command);
    if (ok) {
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1500);
      onNotify?.({
        title: 'Comando copiado',
        detail: command,
        icon: 'terminal',
      });
    } else {
      onNotify?.({
        title: 'Não foi possível copiar',
        detail: 'Copie o comando manualmente.',
        icon: 'error',
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      onKeyDown={(event) => event.stopPropagation()}
      title={command}
      aria-label="Copiar comando de instalação"
      className={[
        'inline-flex items-center gap-1 rounded-[8px] border border-transparent px-1.5 py-1 text-[11px] font-mono font-medium transition-colors cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]',
        copied
          ? 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-hero)]'
          : 'text-[var(--text-muted)] hover:border-[var(--border)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {copied ? (
        <Check className="h-3 w-3" strokeWidth={2.2} />
      ) : (
        <Terminal className="h-3 w-3 opacity-85" strokeWidth={1.75} />
      )}
      <span>{copied ? 'Copiado' : 'CLI'}</span>
    </button>
  );
}
