import React from 'react';
import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import type { EditablePhase, EditableTool } from '@/lib/hub';
import { InlineConfirm } from '../ui/InlineConfirm';
import type { PhaseDraftState } from './types';

interface PhasesTabProps {
  tools: EditableTool[];
  phases: EditablePhase[];
  confirmDeletePhaseId: string | null;
  onMovePhase: (index: number, direction: -1 | 1) => void;
  onSavePhase: (phaseId: string, draft: PhaseDraftState) => boolean;
  onRequestDeletePhase: (phaseId: string | null) => void;
  onDeletePhase: (phase: EditablePhase) => void;
}

export function PhasesTab({
  tools,
  phases,
  confirmDeletePhaseId,
  onMovePhase,
  onSavePhase,
  onRequestDeletePhase,
  onDeletePhase,
}: PhasesTabProps) {
  const [editingPhaseId, setEditingPhaseId] = React.useState<string | null>(null);
  const [phaseDraft, setPhaseDraft] = React.useState<PhaseDraftState>({
    label: '',
    shortLabel: '',
    description: '',
  });

  const startEditPhase = (phase: EditablePhase) => {
    setEditingPhaseId(phase.id);
    setPhaseDraft({
      label: phase.label,
      shortLabel: phase.shortLabel,
      description: phase.description,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12px] text-[var(--text-muted)]">
          Reordene as colunas do Kanban e ajuste títulos e descrições.
        </p>
      </div>

      <ul className="space-y-2.5">
        {phases.map((phase, index) => {
          const isEditing = editingPhaseId === phase.id;
          const count = tools.filter((t) => t.phase === phase.id).length;
          return (
            <li
              key={phase.id}
              className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              {isEditing ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                        Nome completo
                      </label>
                      <input
                        type="text"
                        value={phaseDraft.label}
                        onChange={(e) =>
                          setPhaseDraft((prev) => ({ ...prev, label: e.target.value }))
                        }
                        className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-1.5 text-[13px] font-medium text-[var(--text-hero)] focus:border-[var(--border-hover)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                        Rótulo curto
                      </label>
                      <input
                        type="text"
                        value={phaseDraft.shortLabel}
                        onChange={(e) =>
                          setPhaseDraft((prev) => ({ ...prev, shortLabel: e.target.value }))
                        }
                        className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-1.5 text-[13px] font-medium text-[var(--text-hero)] focus:border-[var(--border-hover)] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                      Descrição
                    </label>
                    <textarea
                      rows={2}
                      value={phaseDraft.description}
                      onChange={(e) =>
                        setPhaseDraft((prev) => ({ ...prev, description: e.target.value }))
                      }
                      className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-1.5 text-[13px] text-[var(--text-secondary)] focus:border-[var(--border-hover)] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPhaseId(null)}
                      className="rounded-[8px] border border-[var(--border)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSavePhase(phase.id, phaseDraft)) {
                          setEditingPhaseId(null);
                        }
                      }}
                      className="rounded-[8px] bg-[var(--primary)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] cursor-pointer"
                    >
                      Salvar fase
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-[var(--badge-bg)] px-1.5 font-mono text-[10px] font-medium tabular-nums text-[var(--badge-text)]">
                        {phase.order}
                      </span>
                      <h3 className="text-[14px] font-semibold text-[var(--text-hero)]">
                        {phase.label}
                      </h3>
                      <span className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                        {phase.shortLabel}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                        {count} {count === 1 ? 'ferramenta' : 'ferramentas'}
                      </span>
                    </div>
                    {phase.description && (
                      <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                        {phase.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onMovePhase(index, -1)}
                      disabled={index === 0}
                      aria-label={`Subir fase ${phase.label}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-[var(--border)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMovePhase(index, 1)}
                      disabled={index === phases.length - 1}
                      aria-label={`Descer fase ${phase.label}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-[var(--border)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditPhase(phase)}
                      className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border)] bg-transparent px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" strokeWidth={1.75} />
                      <span>Editar</span>
                    </button>
                    {phases.length > 1 && (
                      <InlineConfirm
                        confirming={confirmDeletePhaseId === phase.id}
                        onConfirm={() => {
                          onDeletePhase(phase);
                          onRequestDeletePhase(null);
                        }}
                        onCancel={() => onRequestDeletePhase(null)}
                      >
                        <button
                          type="button"
                          onClick={() => onRequestDeletePhase(phase.id)}
                          aria-label={`Excluir fase ${phase.label}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-muted)] hover:border-[var(--border)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </InlineConfirm>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
