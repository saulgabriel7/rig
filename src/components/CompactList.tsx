import React from 'react';
import { ExternalLink } from 'lucide-react';
import {
  AnimatedCheckIcon,
  AnimatedLayersIcon,
  AnimatedPlusIcon,
  AnimatedXIcon,
} from './icons/AnimatedIcons';
import { DRAG_TOOL_MIME, type EditablePhase, type EditableTool } from '@/lib/hub';
import { StackTray } from './StackTray';

interface CompactListProps {
  phases: EditablePhase[];
  groupedTools: Record<string, EditableTool[]>;
  stackTools: EditableTool[];
  stackIds: Set<string>;
  draggingToolId: string | null;
  hasActiveFilter: boolean;
  onOpenTool: (tool: EditableTool) => void;
  onToggleStack: (toolId: string) => void;
  onAddToStack: (toolId: string) => void;
  onRemoveFromStack: (toolId: string) => void;
  onClearStack: () => void;
  onOpenCopyModal: () => void;
  onDragStateChange: (toolId: string | null) => void;
}

export function CompactList({
  phases,
  groupedTools,
  stackTools,
  stackIds,
  draggingToolId,
  hasActiveFilter,
  onOpenTool,
  onToggleStack,
  onAddToStack,
  onRemoveFromStack,
  onClearStack,
  onOpenCopyModal,
  onDragStateChange,
}: CompactListProps) {
  const [mobileStackOpen, setMobileStackOpen] = React.useState(false);
  const [pulseCount, setPulseCount] = React.useState(0);
  const prevCountRef = React.useRef(stackTools.length);

  React.useEffect(() => {
    if (prevCountRef.current !== stackTools.length) {
      prevCountRef.current = stackTools.length;
      setPulseCount((prev) => prev + 1);
    }
  }, [stackTools.length]);

  const visiblePhases = phases.filter(
    (phase) => (groupedTools[phase.id]?.length ?? 0) > 0,
  );

  const handleDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    toolId: string,
  ) => {
    event.dataTransfer.setData(DRAG_TOOL_MIME, toolId);
    event.dataTransfer.setData('text/plain', toolId);
    event.dataTransfer.effectAllowed = 'copy';
    onDragStateChange(toolId);
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col lg:flex-row gap-4 px-4 sm:px-5 py-4 overflow-hidden bg-[var(--bg)]">
      {/* Main list area */}
      <div className="flex-1 min-h-0 min-w-0 overflow-y-auto subtle-scroll pr-0.5 pb-20 lg:pb-4">
        {visiblePhases.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[var(--border)] bg-[var(--bg-subtle)] px-6 py-16 text-center">
            <p className="text-[14px] font-semibold text-[var(--text)]">
              Nenhuma ferramenta encontrada
            </p>
            <p className="mt-1 text-[12px] text-[var(--text-muted)]">
              {hasActiveFilter
                ? 'Tente ajustar o termo de busca ou selecionar outra missão.'
                : 'Não há itens disponíveis para exibição.'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {visiblePhases.map((phase) => {
              const items = groupedTools[phase.id] ?? [];
              return (
                <section key={phase.id} aria-label={phase.label}>
                  <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm px-2 py-2">
                    <h2 className="text-[12px] font-semibold tracking-tight text-[var(--text)]">
                      {phase.label}
                    </h2>
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-[var(--badge-bg)] px-1.5 font-mono text-[10px] font-medium tabular-nums text-[var(--badge-text)]">
                      {items.length}
                    </span>
                  </header>

                  <div className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
                    {items.map((tool) => {
                      const inStack = stackIds.has(tool.id);
                      return (
                        <div
                          key={tool.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, tool.id)}
                          onDragEnd={() => onDragStateChange(null)}
                          onClick={() => onOpenTool(tool)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onOpenTool(tool);
                            }
                          }}
                          role="button"
                          tabIndex={0}
                          className={[
                            'group flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 px-2.5 py-2.5 transition-colors cursor-pointer',
                            'hover:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[var(--border-hover)]',
                          ].join(' ')}
                        >
                          <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                            <div className="flex items-center gap-2 shrink-0 sm:w-[230px] md:w-[250px]">
                              <span className="truncate text-[13px] font-semibold text-[var(--text)]">
                                {tool.name}
                              </span>
                              {tool.isCoreKit && (
                                <span className="shrink-0 inline-flex items-center rounded-full bg-[var(--badge-bg)] px-2 py-0.5 text-[10px] font-medium leading-none text-[var(--badge-text)]">
                                  Kit principal
                                </span>
                              )}
                            </div>
                            <p className="min-w-0 flex-1 truncate text-[12px] text-[var(--text-muted)]">
                              {tool.shortDesc}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={tool.primaryUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              onKeyDown={(e) => e.stopPropagation()}
                              aria-label={`Abrir ${tool.name} em nova aba`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface)] hover:text-[var(--text-hero)]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </a>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleStack(tool.id);
                              }}
                              onKeyDown={(e) => e.stopPropagation()}
                              aria-pressed={inStack}
                              className={[
                                'inline-flex items-center gap-1 rounded-[8px] border px-2.5 py-1 text-[11px] font-medium leading-none transition-all duration-150 active:scale-[0.97] cursor-pointer',
                                inStack
                                  ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]'
                                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)]',
                              ].join(' ')}
                            >
                              <span className="relative inline-flex h-3 w-3 items-center justify-center">
                                {inStack ? (
                                  <AnimatedCheckIcon key="check" className="h-3 w-3" strokeWidth={2} />
                                ) : (
                                  <AnimatedPlusIcon key="plus" className="h-3 w-3" strokeWidth={2} />
                                )}
                              </span>
                              <span>{inStack ? 'Na stack' : 'Stack'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop sticky Stack tray */}
      <StackTray
        stackTools={stackTools}
        phases={phases}
        isDraggingTool={Boolean(draggingToolId)}
        onAddTool={onAddToStack}
        onRemoveTool={onRemoveFromStack}
        onClearStack={onClearStack}
        onOpenTool={onOpenTool}
        onOpenCopyModal={onOpenCopyModal}
        className="hidden lg:flex h-full min-h-0 w-[280px] xl:w-[304px] shrink-0"
      />

      {/* Mobile floating Stack button */}
      <div className="fixed bottom-4 right-4 z-30 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileStackOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hover)] bg-[var(--primary)] px-4 py-2.5 text-[12px] font-medium text-[var(--primary-fg)] shadow-[var(--shadow-elevated)] cursor-pointer"
        >
          <AnimatedLayersIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Stack</span>
          <span
            key={pulseCount}
            className={[
              'inline-block font-mono text-[11px] tabular-nums opacity-85',
              pulseCount > 0 ? 'animate-rig-count-pulse' : '',
            ].join(' ')}
          >
            {stackTools.length}
          </span>
        </button>
      </div>

      {/* Mobile Stack sheet */}
      {mobileStackOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Stack deste projeto"
        >
          <div
            onClick={() => setMobileStackOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px] animate-rig-fade"
          />
          <div className="relative z-10 w-full max-h-[82dvh] flex flex-col rounded-t-[12px] border-t border-[var(--border)] bg-[var(--surface-elevated)] p-3 pb-5 shadow-[var(--shadow-elevated)]">
            <div className="mb-2 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setMobileStackOpen(false)}
                aria-label="Fechar stack"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
              >
                <AnimatedXIcon className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            <StackTray
              stackTools={stackTools}
              phases={phases}
              isDraggingTool={false}
              onAddTool={onAddToStack}
              onRemoveTool={onRemoveFromStack}
              onClearStack={onClearStack}
              onOpenTool={(tool) => {
                setMobileStackOpen(false);
                onOpenTool(tool);
              }}
              onOpenCopyModal={() => {
                setMobileStackOpen(false);
                onOpenCopyModal();
              }}
              className="flex-1 min-h-0"
              compactHeader
            />
          </div>
        </div>
      )}
    </div>
  );
}
