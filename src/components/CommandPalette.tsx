import React from 'react';
import { Check, CornerDownLeft, Plus, Search, X } from 'lucide-react';
import {
  getPhaseMeta,
  matchesToolSearch,
  type EditablePhase,
  type EditableTool,
  type FilterMode,
} from '@/lib/hub';

interface MissionOption {
  id: FilterMode;
  label: string;
  count: number;
}

interface CommandPaletteProps {
  open: boolean;
  tools: EditableTool[];
  phases: EditablePhase[];
  missions: MissionOption[];
  stackIds: Set<string>;
  initialQuery?: string;
  onClose: () => void;
  onSelectTool: (tool: EditableTool) => void;
  onSelectMission: (mission: FilterMode) => void;
  onToggleStack: (toolId: string) => void;
  onApplySearch: (query: string) => void;
}

export function CommandPalette({
  open,
  tools,
  phases,
  missions,
  stackIds,
  initialQuery = '',
  onClose,
  onSelectTool,
  onSelectMission,
  onToggleStack,
  onApplySearch,
}: CommandPaletteProps) {
  const [query, setQuery] = React.useState(initialQuery);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open, initialQuery]);

  const filteredTools = React.useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return tools.filter((t) => t.isCoreKit).slice(0, 8);
    }
    return tools.filter((tool) => matchesToolSearch(tool, trimmed, phases)).slice(0, 16);
  }, [tools, phases, query]);

  const showMissions = query.trim().length === 0;
  const totalItems = (showMissions ? missions.length : 0) + filteredTools.length;

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  React.useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => (totalItems > 0 ? (prev + 1) % totalItems : 0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) =>
          totalItems > 0 ? (prev - 1 + totalItems) % totalItems : 0,
        );
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (totalItems === 0 && query.trim()) {
          onApplySearch(query.trim());
          onClose();
          return;
        }
        if (showMissions && activeIndex < missions.length) {
          onSelectMission(missions[activeIndex].id);
          onClose();
          return;
        }
        const toolIndex = showMissions ? activeIndex - missions.length : activeIndex;
        const chosen = filteredTools[toolIndex];
        if (chosen) {
          onSelectTool(chosen);
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    open,
    activeIndex,
    totalItems,
    showMissions,
    missions,
    filteredTools,
    query,
    onClose,
    onSelectMission,
    onSelectTool,
    onApplySearch,
  ]);

  React.useEffect(() => {
    const activeEl = listRef.current?.querySelector(`[data-palette-index="${activeIndex}"]`);
    if (activeEl instanceof HTMLElement) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh] sm:pt-[15vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida de ferramentas"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-black/50 dark:bg-black/68 backdrop-blur-[2px] animate-rig-fade"
      />

      <div className="relative z-10 w-full max-w-[600px] overflow-hidden rounded-[12px] border border-[var(--border-command)] bg-[var(--surface-elevated)] shadow-[var(--shadow-command)] animate-rig-palette">
        {/* Input bar */}
        <div className="flex items-center gap-3 border-b border-[var(--border)] bg-[var(--surface-command)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, descrição, fase ou tag..."
            className="flex-1 bg-transparent text-[14px] font-medium text-[var(--text-hero)] placeholder:font-normal placeholder:text-[var(--text-placeholder)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar busca"
              className="rounded-[5px] p-1 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center rounded-[5px] border border-[var(--keycap-border)] bg-[var(--keycap-bg)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--keycap-text)]">
            Esc
          </kbd>
        </div>

        {/* Results */}
        <div
          ref={listRef}
          className="max-h-[380px] overflow-y-auto subtle-scroll p-2"
        >
          {showMissions && (
            <div className="mb-2">
              <div className="px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Missões rápidas
              </div>
              {missions.map((mission, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={mission.id}
                    type="button"
                    data-palette-index={idx}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onSelectMission(mission.id);
                      onClose();
                    }}
                    className={[
                      'flex w-full items-center justify-between rounded-[8px] px-2.5 py-2 text-left text-[13px] transition-colors cursor-pointer',
                      isActive
                        ? 'bg-[var(--surface-hover)] text-[var(--text-hero)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]',
                    ].join(' ')}
                  >
                    <span className="font-medium">{mission.label}</span>
                    <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      {mission.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                {showMissions ? 'Kit principal' : `Ferramentas (${filteredTools.length})`}
              </span>
              {query.trim() && filteredTools.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onApplySearch(query.trim());
                    onClose();
                  }}
                  className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-hero)] cursor-pointer"
                >
                  Filtrar no quadro
                </button>
              )}
            </div>

            {filteredTools.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-[13px] text-[var(--text-muted)]">
                  Nenhuma ferramenta encontrada para &ldquo;{query.trim()}&rdquo;.
                </p>
              </div>
            ) : (
              filteredTools.map((tool, i) => {
                const idx = showMissions ? missions.length + i : i;
                const isActive = activeIndex === idx;
                const phase = getPhaseMeta(tool.phase, phases);
                const inStack = stackIds.has(tool.id);

                return (
                  <div
                    key={tool.id}
                    data-palette-index={idx}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onSelectTool(tool);
                      onClose();
                    }}
                    role="button"
                    tabIndex={-1}
                    className={[
                      'flex items-center justify-between gap-3 rounded-[8px] px-2.5 py-2 transition-colors cursor-pointer',
                      isActive
                        ? 'bg-[var(--surface-hover)]'
                        : 'hover:bg-[var(--surface-hover)]',
                    ].join(' ')}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[13px] font-semibold text-[var(--text)]">
                          {tool.name}
                        </span>
                        <span className="shrink-0 text-[10px] font-medium text-[var(--text-muted)]">
                          {phase.order}. {phase.shortLabel}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">
                        {tool.shortDesc}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleStack(tool.id);
                      }}
                      className={[
                        'shrink-0 inline-flex items-center gap-1 rounded-[8px] border px-2 py-1 text-[10px] font-medium leading-none transition-colors cursor-pointer',
                        inStack
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)]',
                      ].join(' ')}
                    >
                      {inStack ? (
                        <>
                          <Check className="h-2.5 w-2.5" strokeWidth={2.25} />
                          <span>Na stack</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-2.5 w-2.5" strokeWidth={2.25} />
                          <span>Stack</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2 text-[11px] font-medium text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded-[5px] border border-[var(--keycap-border)] bg-[var(--keycap-bg)] px-1 py-0.5 font-mono text-[10px] text-[var(--keycap-text)]">
                ↑↓
              </kbd>
              <span>navegar</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="inline-flex items-center rounded-[5px] border border-[var(--keycap-border)] bg-[var(--keycap-bg)] px-1 py-0.5 font-mono text-[10px] text-[var(--keycap-text)]">
                <CornerDownLeft className="h-2.5 w-2.5" />
              </kbd>
              <span>abrir</span>
            </span>
          </div>
          <span className="font-mono text-[10px]">⌘K</span>
        </div>
      </div>
    </div>
  );
}
