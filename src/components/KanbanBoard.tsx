import React from 'react';
import type { EditablePhase, EditableTool } from '@/lib/hub';
import { ToolCard } from './ToolCard';
import { StackTray } from './StackTray';
import type { StatusToastItem } from './StatusFeedback';

type MobileTabId = string;

interface KanbanBoardProps {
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
  onNotify?: (toast: Omit<StatusToastItem, 'id'>) => void;
}

export function KanbanBoard({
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
  onNotify,
}: KanbanBoardProps) {
  const [mobileTab, setMobileTab] = React.useState<MobileTabId>(phases[0]?.id ?? 'stack');

  React.useEffect(() => {
    if (mobileTab !== 'stack' && !phases.some((p) => p.id === mobileTab)) {
      setMobileTab(phases[0]?.id ?? 'stack');
    }
  }, [phases, mobileTab]);

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[var(--bg)]">
      {/* Mobile phase tabs */}
      <div
        role="tablist"
        aria-label="Fases do projeto"
        className="flex lg:hidden items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-[var(--divider)] bg-[var(--bg)] px-4 py-2"
      >
        {phases.map((phase) => {
          const count = groupedTools[phase.id]?.length ?? 0;
          const active = mobileTab === phase.id;
          return (
            <button
              key={phase.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMobileTab(phase.id)}
              className={[
                'shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer',
                active
                  ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                  : 'border-[var(--pill-inactive-border)] bg-[var(--pill-inactive-bg)] text-[var(--text-secondary)] hover:text-[var(--text-hero)]',
              ].join(' ')}
            >
              <span>
                {phase.order}. {phase.shortLabel}
              </span>
              <span
                className={[
                  'font-mono text-[10px] tabular-nums',
                  active ? 'opacity-80' : 'text-[var(--text-muted)]',
                ].join(' ')}
              >
                {count}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'stack'}
          onClick={() => setMobileTab('stack')}
          className={[
            'shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer',
            mobileTab === 'stack'
              ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
              : 'border-[var(--nav-stack-border)] bg-[var(--nav-stack-bg)] text-[var(--nav-stack-text)]',
          ].join(' ')}
        >
          <span>Stack</span>
          <span
            className={[
              'font-mono text-[10px] tabular-nums',
              mobileTab === 'stack' ? 'opacity-80' : 'text-[var(--text-muted)]',
            ].join(' ')}
          >
            {stackTools.length}
          </span>
        </button>
      </div>

      {/* Mobile content panel */}
      <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll p-4 lg:hidden">
        {mobileTab === 'stack' ? (
          <StackTray
            stackTools={stackTools}
            phases={phases}
            isDraggingTool={Boolean(draggingToolId)}
            onAddTool={onAddToStack}
            onRemoveTool={onRemoveFromStack}
            onClearStack={onClearStack}
            onOpenTool={onOpenTool}
            onOpenCopyModal={onOpenCopyModal}
            className="min-h-[360px]"
          />
        ) : (
          (() => {
            const phase = phases.find((p) => p.id === mobileTab) ?? phases[0];
            if (!phase) return null;
            const items = groupedTools[phase.id] ?? [];
            return (
              <section aria-label={phase.label} className="space-y-3 pb-10">
                <header>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[14px] font-semibold tracking-tight text-[var(--text)]">
                      {phase.label}
                    </h2>
                    <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      {items.length}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                    {phase.description}
                  </p>
                </header>

                {items.length === 0 ? (
                  <div className="rounded-[12px] border border-dashed border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-8 text-center">
                    <p className="text-[12px] text-[var(--text-muted)]">
                      {hasActiveFilter
                        ? 'Nenhuma ferramenta desta fase corresponde ao filtro.'
                        : 'Nenhuma ferramenta nesta fase.'}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {items.map((tool) => (
                      <ToolCard
                        key={tool.id}
                        tool={tool}
                        inStack={stackIds.has(tool.id)}
                        onOpen={onOpenTool}
                        onToggleStack={onToggleStack}
                        onDragStateChange={onDragStateChange}
                        onNotify={onNotify}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })()
        )}
      </div>

      {/* Desktop horizontal board + fixed Stack tray */}
      <div className="hidden lg:flex flex-1 min-h-0 gap-4 px-5 py-4 overflow-hidden">
        <div
          className="flex-1 min-w-0 flex gap-3.5 overflow-x-auto subtle-scroll pb-2"
          role="region"
          aria-label="Colunas Kanban por fase"
        >
          {phases.map((phase) => {
            const items = groupedTools[phase.id] ?? [];
            return (
              <section
                key={phase.id}
                aria-label={phase.label}
                className="flex h-full min-h-0 w-[278px] xl:w-[294px] shrink-0 flex-col rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)]"
              >
                <header
                  title={phase.description}
                  className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-3.5 py-2.5 shrink-0"
                >
                  <h2 className="truncate text-[12px] font-semibold tracking-tight text-[var(--text)]">
                    {phase.label}
                  </h2>
                  <span className="shrink-0 inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-[var(--badge-bg)] px-1.5 font-mono text-[10px] font-medium tabular-nums text-[var(--badge-text)]">
                    {items.length}
                  </span>
                </header>

                <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll p-2.5 flex flex-col gap-2">
                  {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[var(--border)] px-3 py-8 text-center">
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {hasActiveFilter
                          ? 'Sem resultados nesta fase'
                          : 'Fase vazia'}
                      </p>
                    </div>
                  ) : (
                    items.map((tool) => (
                      <ToolCard
                        key={tool.id}
                        tool={tool}
                        inStack={stackIds.has(tool.id)}
                        onOpen={onOpenTool}
                        onToggleStack={onToggleStack}
                        onDragStateChange={onDragStateChange}
                        onNotify={onNotify}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Sticky right Stack tray */}
        <StackTray
          stackTools={stackTools}
          phases={phases}
          isDraggingTool={Boolean(draggingToolId)}
          onAddTool={onAddToStack}
          onRemoveTool={onRemoveFromStack}
          onClearStack={onClearStack}
          onOpenTool={onOpenTool}
          onOpenCopyModal={onOpenCopyModal}
          className="h-full min-h-0 w-[280px] xl:w-[304px] shrink-0"
        />
      </div>
    </div>
  );
}
