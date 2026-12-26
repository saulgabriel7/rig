import React from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { EditableMission, EditableTool } from '@/lib/hub';
import { InlineConfirm } from '../ui/InlineConfirm';
import type { MissionDraftState } from './types';

interface MissionsTabProps {
  tools: EditableTool[];
  missions: EditableMission[];
  confirmDeleteMissionId: string | null;
  onCreateMission: (draft: MissionDraftState) => boolean;
  onSaveMission: (missionId: string, draft: MissionDraftState) => boolean;
  onRequestDeleteMission: (missionId: string | null) => void;
  onDeleteMission: (mission: EditableMission) => void;
}

export function MissionsTab({
  tools,
  missions,
  confirmDeleteMissionId,
  onCreateMission,
  onSaveMission,
  onRequestDeleteMission,
  onDeleteMission,
}: MissionsTabProps) {
  const [editingMissionId, setEditingMissionId] = React.useState<string | null>(null);
  const [missionDraft, setMissionDraft] = React.useState<MissionDraftState>({
    label: '',
    description: '',
  });
  const [newMissionOpen, setNewMissionOpen] = React.useState(false);
  const [newMissionDraft, setNewMissionDraft] = React.useState<MissionDraftState>({
    label: '',
    description: '',
  });

  const startEditMission = (mission: EditableMission) => {
    setEditingMissionId(mission.id);
    setMissionDraft({
      label: mission.label,
      description: mission.description,
    });
  };

  const handleSubmitNew = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (onCreateMission(newMissionDraft)) {
      setNewMissionDraft({ label: '', description: '' });
      setNewMissionOpen(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="text-[12px] text-[var(--text-muted)]">
          Crie ou edite missões rápidas para filtrar ferramentas por objetivo.
        </p>
        <button
          type="button"
          onClick={() => setNewMissionOpen((prev) => !prev)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-3.5 py-2 text-[12px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] active:scale-[0.98] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Nova missão</span>
        </button>
      </div>

      {newMissionOpen && (
        <form
          onSubmit={handleSubmitNew}
          className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Nome da missão
              </label>
              <input
                type="text"
                required
                value={newMissionDraft.label}
                onChange={(e) =>
                  setNewMissionDraft((prev) => ({ ...prev, label: e.target.value }))
                }
                placeholder="Ex.: Mobile / React Native"
                className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-1.5 text-[13px] font-medium text-[var(--text-hero)] placeholder:font-normal placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Descrição
              </label>
              <input
                type="text"
                value={newMissionDraft.description}
                onChange={(e) =>
                  setNewMissionDraft((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Resumo curto do fluxo"
                className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-1.5 text-[13px] text-[var(--text-secondary)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setNewMissionOpen(false);
                setNewMissionDraft({ label: '', description: '' });
              }}
              className="rounded-[8px] border border-[var(--border)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-[8px] bg-[var(--primary)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] cursor-pointer"
            >
              Criar missão
            </button>
          </div>
        </form>
      )}

      <ul className="space-y-2.5">
        {missions.map((mission) => {
          const isEditing = editingMissionId === mission.id;
          const count = tools.filter((t) => t.missions.includes(mission.id)).length;
          return (
            <li
              key={mission.id}
              className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              {isEditing ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                        Nome
                      </label>
                      <input
                        type="text"
                        value={missionDraft.label}
                        onChange={(e) =>
                          setMissionDraft((prev) => ({ ...prev, label: e.target.value }))
                        }
                        className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-1.5 text-[13px] font-medium text-[var(--text-hero)] focus:border-[var(--border-hover)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                        Descrição
                      </label>
                      <input
                        type="text"
                        value={missionDraft.description}
                        onChange={(e) =>
                          setMissionDraft((prev) => ({ ...prev, description: e.target.value }))
                        }
                        className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-1.5 text-[13px] text-[var(--text-secondary)] focus:border-[var(--border-hover)] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingMissionId(null)}
                      className="rounded-[8px] border border-[var(--border)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSaveMission(mission.id, missionDraft)) {
                          setEditingMissionId(null);
                        }
                      }}
                      className="rounded-[8px] bg-[var(--primary)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] cursor-pointer"
                    >
                      Salvar missão
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[14px] font-semibold text-[var(--text-hero)]">
                        {mission.label}
                      </h3>
                      <span className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                        {mission.id}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                        {count} {count === 1 ? 'ferramenta' : 'ferramentas'}
                      </span>
                    </div>
                    {mission.description && (
                      <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                        {mission.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditMission(mission)}
                      className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border)] bg-transparent px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" strokeWidth={1.75} />
                      <span>Editar</span>
                    </button>

                    <InlineConfirm
                      confirming={confirmDeleteMissionId === mission.id}
                      onConfirm={() => {
                        onDeleteMission(mission);
                        onRequestDeleteMission(null);
                      }}
                      onCancel={() => onRequestDeleteMission(null)}
                    >
                      <button
                        type="button"
                        onClick={() => onRequestDeleteMission(mission.id)}
                        aria-label={`Excluir missão ${mission.label}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-muted)] hover:border-[var(--border)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </InlineConfirm>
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
