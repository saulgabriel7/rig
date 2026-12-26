import React from 'react';
import { AlertTriangle, Eye, ExternalLink, Terminal } from 'lucide-react';
import {
  AnimatedLayersIcon,
  AnimatedRotateCcwIcon,
  AnimatedXIcon,
} from './icons/AnimatedIcons';
import {
  DRAG_TOOL_MIME,
  formatToolNamesPt,
  getPhaseMeta,
  getStackConflicts,
  type EditablePhase,
  type EditableTool,
} from '@/lib/hub';

interface StackTrayProps {
  stackTools: EditableTool[];
  phases: EditablePhase[];
  isDraggingTool: boolean;
  onAddTool: (toolId: string) => void;
  onRemoveTool: (toolId: string) => void;
  onClearStack: () => void;
  onOpenTool: (tool: EditableTool) => void;
  onOpenCopyModal: () => void;
  className?: string;
  compactHeader?: boolean;
}

const REMOVE_ANIMATION_MS = 150;

export function StackTray({
  stackTools,
  phases,
  isDraggingTool,
  onAddTool,
  onRemoveTool,
  onClearStack,
  onOpenTool,
  onOpenCopyModal,
  className = '',
  compactHeader = false,
}: StackTrayProps) {
  const [isOver, setIsOver] = React.useState(false);
  const [confirmClear, setConfirmClear] = React.useState(false);
  const [removingIds, setRemovingIds] = React.useState<Set<string>>(() => new Set());
  const [pulseCount, setPulseCount] = React.useState(0);

  const dragDepthRef = React.useRef(0);
  const removeTimersRef = React.useRef<Map<string, number>>(new Map());
  const prevCountRef = React.useRef(stackTools.length);

  React.useEffect(() => {
    if (stackTools.length === 0) {
      setConfirmClear(false);
    }
    if (prevCountRef.current !== stackTools.length) {
      prevCountRef.current = stackTools.length;
      setPulseCount((prev) => prev + 1);
    }
  }, [stackTools.length]);

  React.useEffect(() => {
    const validIds = new Set(stackTools.map((t) => t.id));
    setRemovingIds((prev) => {
      let changed = false;
      const next = new Set<string>();
      for (const id of prev) {
        if (validIds.has(id)) next.add(id);
        else changed = true;
      }
      return changed ? next : prev;
    });
  }, [stackTools]);

  React.useEffect(() => {
    const timers = removeTimersRef.current;
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const handleAnimatedRemove = React.useCallback(
    (toolId: string) => {
      if (removeTimersRef.current.has(toolId)) return;

      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.add(toolId);
        return next;
      });

      const timer = window.setTimeout(() => {
        removeTimersRef.current.delete(toolId);
        setRemovingIds((prev) => {
          if (!prev.has(toolId)) return prev;
          const next = new Set(prev);
          next.delete(toolId);
          return next;
        });
        onRemoveTool(toolId);
      }, REMOVE_ANIMATION_MS);

      removeTimersRef.current.set(toolId, timer);
    },
    [onRemoveTool],
  );

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current += 1;
    setIsOver(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = () => {
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setIsOver(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsOver(false);
    const toolId =
      event.dataTransfer.getData(DRAG_TOOL_MIME) ||
      event.dataTransfer.getData('text/plain');
    if (toolId) {
      onAddTool(toolId);
    }
  };

  const installCmdCount = stackTools.filter((tool) => Boolean(tool.installCmd)).length;
  const conflicts = React.useMemo(() => getStackConflicts(stackTools), [stackTools]);

  return (
    <aside
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label="Stack deste projeto"
      className={[
        'flex flex-col rounded-[12px] border transition-colors duration-150',
        'bg-[var(--surface)] shadow-[var(--shadow-card)]',
        isOver
          ? 'border-dashed border-[var(--border-hover)] bg-[var(--surface-hover)]'
          : isDraggingTool
            ? 'border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]'
            : 'border-[var(--border)]',
        className,
      ].join(' ')}
    >
      {/* Header */}
      <div
        className={[
          'flex items-start justify-between gap-2 border-b border-[var(--border)]',
          compactHeader ? 'px-3.5 py-3' : 'px-3.5 py-3',
        ].join(' ')}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <AnimatedLayersIcon className="h-3.5 w-3.5 text-[var(--text-secondary)]" strokeWidth={1.75} />
            <h2 className="text-[13px] font-semibold tracking-tight text-[var(--text)] truncate">
              Stack deste projeto
            </h2>
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {stackTools.length === 0
              ? 'Arraste cards ou clique em + Stack'
              : `${stackTools.length} ${stackTools.length === 1 ? 'ferramenta salva' : 'ferramentas salvas'}${
                  installCmdCount > 0
                    ? ` · ${installCmdCount} ${installCmdCount === 1 ? 'comando' : 'comandos'}`
                    : ''
                }`}
          </p>
        </div>
        <span
          key={pulseCount}
          className={[
            'shrink-0 inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-[var(--badge-bg)] px-1.5 font-mono text-[11px] font-medium tabular-nums text-[var(--badge-text)]',
            pulseCount > 0 ? 'animate-rig-count-pulse' : '',
          ].join(' ')}
        >
          {stackTools.length}
        </span>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll p-2.5">
        {stackTools.length === 0 ? (
          <div
            className={[
              'flex flex-col items-center justify-center rounded-[12px] border border-dashed px-4 py-8 text-center transition-colors',
              isOver
                ? 'border-[var(--border-hover)] bg-[var(--surface-hover)]'
                : 'border-[var(--border)] bg-[var(--bg-subtle)]',
            ].join(' ')}
          >
            <p className="text-[12px] font-medium text-[var(--text-secondary)]">
              {isOver ? 'Solte para adicionar' : 'Nenhuma ferramenta selecionada'}
            </p>
            <p className="mt-1 max-w-[200px] text-[11px] leading-relaxed text-[var(--text-muted)]">
              Monte o conjunto ideal e copie em Markdown com links e comandos.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col">
            {stackTools.map((tool) => {
              const phase = getPhaseMeta(tool.phase, phases);
              const isRemoving = removingIds.has(tool.id);
              return (
                <li
                  key={tool.id}
                  data-removing={isRemoving ? 'true' : undefined}
                  className="stack-item-collapse"
                >
                  <div className="min-h-0 overflow-hidden">
                    <div
                      className={[
                        'group flex items-start justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-2 transition-colors hover:border-[var(--border-hover)]',
                        isRemoving ? 'animate-rig-stack-out' : 'animate-rig-stack-in',
                      ].join(' ')}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenTool(tool)}
                        className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)] rounded-[5px]"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[12px] font-semibold text-[var(--text)]">
                            {tool.name}
                          </span>
                          {tool.installCmd && (
                            <Terminal
                              className="h-3 w-3 shrink-0 text-[var(--text-muted)]"
                              strokeWidth={1.75}
                              aria-label="Possui comando de instalação"
                            />
                          )}
                        </div>
                        <span className="block truncate text-[10px] text-[var(--text-muted)] mt-0.5">
                          {phase.order}. {phase.shortLabel}
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-0.5 pt-0.5">
                        <a
                          href={tool.primaryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Abrir ${tool.name}`}
                          className="rounded-[5px] p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)]"
                        >
                          <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleAnimatedRemove(tool.id)}
                          disabled={isRemoving}
                          aria-label={`Remover ${tool.name} da stack`}
                          className="rounded-[5px] p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer disabled:pointer-events-none"
                        >
                          <AnimatedXIcon className="h-3 w-3" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
            {isOver && (
              <li
                key="drop-placeholder"
                className="animate-rig-stack-in rounded-[10px] border border-dashed border-[var(--border-hover)] bg-[var(--surface-hover)] px-3 py-2 text-center text-[11px] font-medium text-[var(--text-hero)]"
              >
                Solte para adicionar à stack
              </li>
            )}
          </ul>
        )}
      </div>

      {/* Conflict warning (non-blocking) */}
      {conflicts.length > 0 && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 space-y-1.5">
          {conflicts.map((conflict) => (
            <div
              key={conflict.group}
              className="flex items-start gap-2 rounded-[8px] border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--text-secondary)]"
            >
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-hero)]"
                strokeWidth={1.75}
              />
              <p className="min-w-0">
                <span className="font-semibold text-[var(--text-hero)]">
                  {conflict.label}:
                </span>{' '}
                {formatToolNamesPt(conflict.tools)} podem competir entre si. Prefira manter apenas 1.
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Footer actions */}
      <div className="border-t border-[var(--border)] p-2.5 flex flex-col gap-2">
        <button
          type="button"
          onClick={onOpenCopyModal}
          disabled={stackTools.length === 0}
          className={[
            'inline-flex w-full items-center justify-center gap-1.5 rounded-[8px] px-3 py-2 text-[12px] font-medium transition-all duration-150 active:scale-[0.98]',
            'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]',
            stackTools.length === 0
              ? 'cursor-not-allowed border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-muted)] opacity-60'
              : 'cursor-pointer bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]',
          ].join(' ')}
        >
          <Eye className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Previw da stack</span>
        </button>

        {confirmClear ? (
          <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2.5 py-1.5 animate-rig-stack-in">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">
              Limpar seleção?
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onClearStack();
                  setConfirmClear(false);
                }}
                className="rounded-[5px] px-2 py-0.5 text-[11px] font-medium bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] cursor-pointer transition-transform active:scale-[0.97]"
              >
                Limpar
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-[5px] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer transition-transform active:scale-[0.97]"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            disabled={stackTools.length === 0}
            className={[
              'inline-flex w-full items-center justify-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-[12px] font-medium transition-all duration-150 active:scale-[0.98]',
              'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]',
              stackTools.length === 0
                ? 'cursor-not-allowed border-[var(--border-subtle)] text-[var(--text-muted)] opacity-50'
                : 'cursor-pointer border-[var(--border)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)]',
            ].join(' ')}
          >
            <AnimatedRotateCcwIcon className="h-3 w-3" strokeWidth={1.75} />
            <span>Novo projeto</span>
          </button>
        )}
      </div>
    </aside>
  );
}
