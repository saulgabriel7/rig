import React from 'react';
import {
  Bookmark,
  ChevronDown,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  getDomainLabel,
  matchesToolSearch,
  type EditablePhase,
  type EditableTool,
} from '@/lib/hub';
import { CoreKitBadge } from '../ui/CoreKitBadge';
import { InlineConfirm } from '../ui/InlineConfirm';

interface ToolsTabProps {
  tools: EditableTool[];
  phases: EditablePhase[];
  searchQuery: string;
  phaseFilter: string;
  confirmDeleteToolId: string | null;
  onChangeSearch: (value: string) => void;
  onChangePhaseFilter: (value: string) => void;
  onOpenNewTool: () => void;
  onOpenEditTool: (tool: EditableTool) => void;
  onMoveToolPhase: (tool: EditableTool, nextPhaseId: string) => void;
  onToggleToolCore: (tool: EditableTool) => void;
  onRequestDeleteTool: (toolId: string | null) => void;
  onDeleteTool: (tool: EditableTool) => void;
}

export function ToolsTab({
  tools,
  phases,
  searchQuery,
  phaseFilter,
  confirmDeleteToolId,
  onChangeSearch,
  onChangePhaseFilter,
  onOpenNewTool,
  onOpenEditTool,
  onMoveToolPhase,
  onToggleToolCore,
  onRequestDeleteTool,
  onDeleteTool,
}: ToolsTabProps) {
  const filteredTools = React.useMemo(
    () =>
      tools.filter((tool) => {
        if (phaseFilter !== 'all' && tool.phase !== phaseFilter) return false;
        return matchesToolSearch(tool, searchQuery, phases);
      }),
    [tools, phases, phaseFilter, searchQuery],
  );

  return (
    <>
      {/* Filter bar + Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-2">
          <div className="flex flex-1 max-w-[380px] items-center gap-2 rounded-[10px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-2 focus-within:border-[var(--border-hover)]">
            <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Buscar no catálogo..."
              className="flex-1 min-w-0 bg-transparent text-[13px] font-medium text-[var(--text-hero)] placeholder:font-normal placeholder:text-[var(--text-placeholder)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                aria-label="Limpar busca"
                className="rounded-[5px] p-0.5 text-[var(--text-muted)] hover:text-[var(--text-hero)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>

          <div className="relative inline-flex items-center">
            <select
              value={phaseFilter}
              onChange={(e) => onChangePhaseFilter(e.target.value)}
              aria-label="Filtrar por fase"
              className="w-full sm:w-auto appearance-none truncate rounded-[8px] border border-[var(--border)] bg-[var(--surface)] pl-3 pr-9 py-2 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] focus:border-[var(--border-hover)] focus:outline-none cursor-pointer"
            >
              <option value="all">Todas as fases ({tools.length})</option>
              {phases.map((phase) => {
                const count = tools.filter((t) => t.phase === phase.id).length;
                return (
                  <option key={phase.id} value={phase.id}>
                    {phase.label} ({count})
                  </option>
                );
              })}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[var(--text-muted)]"
              strokeWidth={1.75}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenNewTool}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-3.5 py-2 text-[12px] font-medium text-[var(--primary-fg)] transition-all duration-150 hover:bg-[var(--primary-hover)] active:scale-[0.98] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Nova ferramenta</span>
        </button>
      </div>

      {/* Editable Tool Rows */}
      <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        {filteredTools.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-[13px] font-semibold text-[var(--text)]">
              Nenhuma ferramenta encontrada
            </p>
            <p className="mt-1 text-[12px] text-[var(--text-muted)]">
              Ajuste o filtro ou crie uma nova ferramenta.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)]">
            {filteredTools.map((tool) => (
              <li
                key={tool.id}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[var(--surface-hover)]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-semibold text-[var(--text)]">
                      {tool.name}
                    </span>
                    {tool.isCoreKit && <CoreKitBadge />}
                    <a
                      href={tool.primaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--text-muted)] hover:text-[var(--text-hero)]"
                    >
                      <span>{getDomainLabel(tool.primaryUrl)}</span>
                      <ExternalLink className="h-2.5 w-2.5" strokeWidth={1.75} />
                    </a>
                  </div>
                  <p className="mt-0.5 truncate text-[12px] text-[var(--text-muted)]">
                    {tool.shortDesc}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="relative inline-flex items-center">
                    <select
                      value={tool.phase}
                      onChange={(e) => onMoveToolPhase(tool, e.target.value)}
                      aria-label={`Fase de ${tool.name}`}
                      className="w-[164px] appearance-none truncate rounded-[8px] border border-[var(--border)] bg-[var(--bg-subtle)] pl-3 pr-8 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] focus:border-[var(--border-hover)] focus:outline-none cursor-pointer"
                    >
                      {phases.map((phase) => (
                        <option key={phase.id} value={phase.id}>
                          {phase.order}. {phase.shortLabel}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[var(--text-muted)]"
                      strokeWidth={1.75}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleToolCore(tool)}
                    aria-pressed={tool.isCoreKit}
                    title={
                      tool.isCoreKit
                        ? 'Remover do Kit Principal'
                        : 'Marcar como Kit Principal'
                    }
                    className={[
                      'inline-flex items-center gap-1 rounded-[8px] border px-2.5 py-1.5 text-[11px] font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer',
                      tool.isCoreKit
                        ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                        : 'border-[var(--border)] bg-transparent text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)]',
                    ].join(' ')}
                  >
                    <Bookmark className="h-3 w-3" strokeWidth={1.75} />
                    <span>Kit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenEditTool(tool)}
                    className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border)] bg-transparent px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)] cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" strokeWidth={1.75} />
                    <span>Editar</span>
                  </button>

                  <InlineConfirm
                    confirming={confirmDeleteToolId === tool.id}
                    onConfirm={() => {
                      onDeleteTool(tool);
                      onRequestDeleteTool(null);
                    }}
                    onCancel={() => onRequestDeleteTool(null)}
                  >
                    <button
                      type="button"
                      onClick={() => onRequestDeleteTool(tool.id)}
                      aria-label={`Excluir ${tool.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </InlineConfirm>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
