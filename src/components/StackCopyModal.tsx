import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, FileCode2, FileText, Terminal } from 'lucide-react';
import {
  AnimatedCopyIcon,
  AnimatedLayersIcon,
  AnimatedXIcon,
} from './icons/AnimatedIcons';
import {
  buildStackExport,
  copyToClipboard,
  formatToolNamesPt,
  getStackConflicts,
  type EditablePhase,
  type EditableTool,
  type StackExportFormat,
} from '@/lib/hub';
import { useOverlay } from '@/hooks/useOverlay';
import { KbdKey } from './ui/KbdKey';

interface StackCopyModalProps {
  open: boolean;
  stackTools: EditableTool[];
  phases: EditablePhase[];
  onClose: () => void;
  onCopied: (details: {
    format: StackExportFormat;
    toolCount: number;
    commandCount: number;
    projectName: string;
  }) => void;
  onCopyError: () => void;
}

const FORMAT_TABS: {
  id: StackExportFormat;
  label: string;
  icon: typeof FileText;
}[] = [
  { id: 'markdown', label: 'Markdown', icon: FileText },
  { id: 'prompt', label: 'Prompt para agente', icon: FileCode2 },
  { id: 'commands', label: 'Só comandos', icon: Terminal },
];

export function StackCopyModal({
  open,
  stackTools,
  phases,
  onClose,
  onCopied,
  onCopyError,
}: StackCopyModalProps) {
  const [format, setFormat] = React.useState<StackExportFormat>('markdown');
  const [projectName, setProjectName] = React.useState('');
  const [isCopying, setIsCopying] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const copyLockRef = React.useRef(false);

  React.useEffect(() => {
    if (!open) {
      copyLockRef.current = false;
      setIsCopying(false);
    }
  }, [open]);

  useOverlay({
    open,
    onClose,
  });

  const commandCount = React.useMemo(
    () => stackTools.filter((t) => Boolean(t.installCmd)).length,
    [stackTools],
  );

  const conflicts = React.useMemo(
    () => getStackConflicts(stackTools),
    [stackTools],
  );

  const previewText = React.useMemo(
    () => buildStackExport(stackTools, format, projectName, phases),
    [stackTools, format, projectName, phases],
  );

  const lineCount = React.useMemo(
    () => previewText.split('\n').length,
    [previewText],
  );

  const handleConfirmCopy = async () => {
    if (stackTools.length === 0 || isCopying || copyLockRef.current) return;
    copyLockRef.current = true;
    setIsCopying(true);
    try {
      const ok = await copyToClipboard(previewText);
      if (ok) {
        onCopied({
          format,
          toolCount: stackTools.length,
          commandCount,
          projectName: projectName.trim(),
        });
      } else {
        copyLockRef.current = false;
        onCopyError();
      }
    } finally {
      setIsCopying(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          key="stack-copy-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rig-copy-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            onClick={onClose}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-black/55 dark:bg-black/72 backdrop-blur-[2px]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 440, damping: 34, mass: 0.85 }}
            className="relative z-10 flex w-full max-w-[680px] max-h-[86dvh] flex-col overflow-hidden rounded-[12px] border border-[var(--border-command)] bg-[var(--surface-elevated)] shadow-[var(--shadow-elevated)]"
          >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <AnimatedLayersIcon className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.75} />
              <h2
                id="rig-copy-modal-title"
                className="text-[16px] font-semibold tracking-tight text-[var(--text-hero)]"
              >
                Preview da stack
              </h2>
            </div>
            <p className="mt-1 text-[12px] text-[var(--text-muted)]">
              {stackTools.length}{' '}
              {stackTools.length === 1 ? 'ferramenta selecionada' : 'ferramentas selecionadas'}
              {commandCount > 0
                ? ` · ${commandCount} ${commandCount === 1 ? 'comando npx' : 'comandos npx'}`
                : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar preview"
            className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]"
          >
            <AnimatedXIcon className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Controls: Project Name + Format Tabs */}
        <div className="border-b border-[var(--border)] bg-[var(--bg-subtle)] px-5 py-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <label
              htmlFor="rig-project-name"
              className="shrink-0 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]"
            >
              Nome do projeto
            </label>
            <input
              ref={inputRef}
              id="rig-project-name"
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Opcional (ex.: Landing SaaS, App Financeiro...)"
              className="flex-1 rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-1.5 text-[13px] font-medium text-[var(--text-hero)] placeholder:font-normal placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label="Formato de exportação"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FORMAT_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = format === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFormat(tab.id)}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                      : 'border-[var(--pill-inactive-border)] bg-[var(--pill-inactive-bg)] text-[var(--text-secondary)] hover:border-[var(--pill-active-border)] hover:text-[var(--text-hero)]',
                  ].join(' ')}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{tab.label}</span>
                  {tab.id === 'commands' && (
                    <span className="font-mono text-[10px] tabular-nums opacity-75">
                      {commandCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Code Preview */}
        <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll bg-[var(--bg)] p-4 sm:p-5 space-y-3">
          {conflicts.length > 0 && (
            <div className="space-y-2">
              {conflicts.map((conflict) => (
                <div
                  key={conflict.group}
                  className="flex items-start gap-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-[12px] leading-relaxed text-[var(--text-secondary)]"
                >
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-hero)]"
                    strokeWidth={1.75}
                  />
                  <p>
                    <span className="font-semibold text-[var(--text-hero)]">
                      {conflict.label}:
                    </span>{' '}
                    {formatToolNamesPt(conflict.tools)} podem competir entre si. Prefira manter apenas 1.
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-[11px] font-mono text-[var(--text-muted)]">
              <span>
                {format === 'markdown'
                  ? 'stack.md'
                  : format === 'prompt'
                    ? 'prompt-stack.txt'
                    : 'install.sh'}
              </span>
              <span className="tabular-nums">
                {lineCount} {lineCount === 1 ? 'linha' : 'linhas'}
              </span>
            </div>
            <pre className="p-4 text-[12px] leading-[1.6] font-mono text-[var(--text-secondary)] whitespace-pre-wrap break-words select-all">
              {previewText}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-3.5">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <KbdKey>Esc</KbdKey>
            <span>para fechar</span>
          </span>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[8px] border border-[var(--border)] bg-transparent px-3.5 py-2 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmCopy}
              disabled={stackTools.length === 0 || isCopying}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-4 py-2 text-[12px] font-medium text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]"
            >
              <AnimatedCopyIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{isCopying ? 'Copiando...' : 'Copiar stack'}</span>
            </button>
          </div>
        </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
