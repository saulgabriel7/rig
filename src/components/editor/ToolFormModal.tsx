import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Plus, X } from 'lucide-react';
import type { EditableMission, EditablePhase } from '@/lib/hub';
import { useOverlay } from '@/hooks/useOverlay';
import type { ToolFormState } from './types';

interface ToolFormModalProps {
  open: boolean;
  initialForm: ToolFormState | null;
  phases: EditablePhase[];
  missions: EditableMission[];
  onClose: () => void;
  onSave: (form: ToolFormState) => { ok: true } | { ok: false; error: string };
}

export function ToolFormModal({
  open,
  initialForm,
  phases,
  missions,
  onClose,
  onSave,
}: ToolFormModalProps) {
  const [form, setForm] = React.useState<ToolFormState | null>(initialForm);
  const [formError, setFormError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setForm(initialForm);
      setFormError(null);
    }
  }, [open, initialForm]);

  useOverlay({
    open,
    onClose,
  });

  const handleSubmit = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) return;
    const result = onSave(form);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    onClose();
  };

  const toggleMission = (missionId: string) => {
    setForm((prev) => {
      if (!prev) return prev;
      const exists = prev.missions.includes(missionId);
      return {
        ...prev,
        missions: exists
          ? prev.missions.filter((id) => id !== missionId)
          : [...prev.missions, missionId],
      };
    });
  };

  const addSecondaryLink = () => {
    setForm((prev) =>
      prev
        ? { ...prev, secondaryLinks: [...prev.secondaryLinks, { label: '', url: 'https://' }] }
        : prev,
    );
  };

  const updateSecondaryLink = (index: number, field: 'label' | 'url', value: string) => {
    setForm((prev) => {
      if (!prev) return prev;
      const next = prev.secondaryLinks.map((link, i) =>
        i === index ? { ...link, [field]: value } : link,
      );
      return { ...prev, secondaryLinks: next };
    });
  };

  const removeSecondaryLink = (index: number) => {
    setForm((prev) =>
      prev
        ? { ...prev, secondaryLinks: prev.secondaryLinks.filter((_, i) => i !== index) }
        : prev,
    );
  };

  return (
    <AnimatePresence>
      {open && form && (
        <div
          key="tool-form-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rig-tool-form-title"
        >
          <motion.div
            onClick={onClose}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-black/55 dark:bg-black/72 backdrop-blur-[2px]"
          />

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 440, damping: 34, mass: 0.85 }}
            className="relative z-10 flex w-full max-w-[640px] max-h-[88dvh] flex-col overflow-hidden rounded-[12px] border border-[var(--border-command)] bg-[var(--surface-elevated)] shadow-[var(--shadow-elevated)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <h2
                id="rig-tool-form-title"
                className="text-[16px] font-semibold tracking-tight text-[var(--text-hero)]"
              >
                {form.id ? 'Editar ferramenta' : 'Nova ferramenta'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar formulário"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* Fields */}
            <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll px-5 py-4 space-y-4">
              {formError && (
                <div className="rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-[12px] font-medium text-[var(--text-hero)]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Nome *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => {
                      setFormError(null);
                      setForm((prev) => (prev ? { ...prev, name: e.target.value } : prev));
                    }}
                    placeholder="Ex.: Linear"
                    className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-2 text-[13px] font-medium text-[var(--text-hero)] placeholder:font-normal placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Fase *
                  </label>
                  <div className="relative mt-1 flex items-center">
                    <select
                      value={form.phase}
                      onChange={(e) =>
                        setForm((prev) => (prev ? { ...prev, phase: e.target.value } : prev))
                      }
                      className="w-full appearance-none truncate rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] pl-3 pr-9 py-2 text-[13px] font-medium text-[var(--text-hero)] transition-colors hover:border-[var(--border-hover)] focus:border-[var(--border-hover)] focus:outline-none cursor-pointer"
                    >
                      {phases.map((phase) => (
                        <option key={phase.id} value={phase.id}>
                          {phase.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 h-4 w-4 text-[var(--text-muted)]"
                      strokeWidth={1.75}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  URL principal *
                </label>
                <input
                  type="url"
                  required
                  value={form.primaryUrl}
                  onChange={(e) => {
                    setFormError(null);
                    setForm((prev) => (prev ? { ...prev, primaryUrl: e.target.value } : prev));
                  }}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-2 font-mono text-[12px] text-[var(--text-hero)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Resumo curto (1 linha)
                </label>
                <input
                  type="text"
                  value={form.shortDesc}
                  onChange={(e) =>
                    setForm((prev) => (prev ? { ...prev, shortDesc: e.target.value } : prev))
                  }
                  placeholder="O que esta ferramenta faz em poucas palavras"
                  className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-2 text-[13px] text-[var(--text-secondary)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Descrição completa
                </label>
                <textarea
                  rows={3}
                  value={form.fullDesc}
                  onChange={(e) =>
                    setForm((prev) => (prev ? { ...prev, fullDesc: e.target.value } : prev))
                  }
                  placeholder="Detalhes exibidos no Drawer lateral"
                  className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-2 text-[13px] text-[var(--text-secondary)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Tags (separadas por vírgula)
                  </label>
                  <input
                    type="text"
                    value={form.tagsInput}
                    onChange={(e) =>
                      setForm((prev) => (prev ? { ...prev, tagsInput: e.target.value } : prev))
                    }
                    placeholder="ui, react, mcp"
                    className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-2 text-[13px] text-[var(--text-secondary)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Comando de instalação (opcional)
                  </label>
                  <input
                    type="text"
                    value={form.installCmd}
                    onChange={(e) =>
                      setForm((prev) => (prev ? { ...prev, installCmd: e.target.value } : prev))
                    }
                    placeholder="npx skills add ..."
                    className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-2 font-mono text-[12px] text-[var(--text-hero)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Quando usar / pré-requisito (opcional)
                  </label>
                  <input
                    type="text"
                    value={form.usageNote}
                    onChange={(e) =>
                      setForm((prev) => (prev ? { ...prev, usageNote: e.target.value } : prev))
                    }
                    placeholder="Ex.: Requer Figma MCP configurado"
                    className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-2 text-[13px] text-[var(--text-secondary)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Grupo exclusivo (opcional)
                  </label>
                  <input
                    type="text"
                    value={form.exclusiveGroup}
                    onChange={(e) =>
                      setForm((prev) =>
                        prev ? { ...prev, exclusiveGroup: e.target.value } : prev,
                      )
                    }
                    placeholder="Ex.: visual-direction"
                    className="mt-1 w-full rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-2 font-mono text-[12px] text-[var(--text-hero)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
                  />
                </div>
              </div>

              {/* Missions multi-select pills */}
              <div>
                <span className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Missões
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {missions.map((mission) => {
                    const active = form.missions.includes(mission.id);
                    return (
                      <button
                        key={mission.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleMission(mission.id)}
                        className={[
                          'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                          active
                            ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                            : 'border-[var(--pill-inactive-border)] bg-[var(--pill-inactive-bg)] text-[var(--text-secondary)] hover:border-[var(--pill-active-border)] hover:text-[var(--text-hero)]',
                        ].join(' ')}
                      >
                        <span>{mission.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* isCoreKit switch */}
              <div className="flex items-center justify-between rounded-[10px] border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2.5">
                <div>
                  <p className="text-[12px] font-semibold text-[var(--text-hero)]">
                    Kit principal
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Exibe o badge &ldquo;Kit principal&rdquo; e inclui no filtro essencial.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.isCoreKit}
                  onClick={() =>
                    setForm((prev) => (prev ? { ...prev, isCoreKit: !prev.isCoreKit } : prev))
                  }
                  className={[
                    'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer',
                    form.isCoreKit
                      ? 'border-[var(--primary)] bg-[var(--primary)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface)]',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'inline-block h-4 w-4 rounded-full transition-transform',
                      form.isCoreKit
                        ? 'translate-x-5.5 bg-[var(--primary-fg)]'
                        : 'translate-x-1 bg-[var(--text-muted)]',
                    ].join(' ')}
                  />
                </button>
              </div>

              {/* Dynamic secondaryLinks */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Links secundários
                  </span>
                  <button
                    type="button"
                    onClick={addSecondaryLink}
                    className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border)] bg-transparent px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" strokeWidth={2} />
                    <span>Adicionar link</span>
                  </button>
                </div>

                {form.secondaryLinks.length > 0 && (
                  <ul className="mt-2 space-y-2">
                    {form.secondaryLinks.map((link, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={link.label}
                          onChange={(e) => updateSecondaryLink(idx, 'label', e.target.value)}
                          placeholder="Rótulo (ex.: GitHub)"
                          className="w-[150px] shrink-0 rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-2.5 py-1.5 text-[12px] text-[var(--text-hero)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
                        />
                        <input
                          type="url"
                          value={link.url}
                          onChange={(e) => updateSecondaryLink(idx, 'url', e.target.value)}
                          placeholder="https://..."
                          className="flex-1 min-w-0 rounded-[8px] border border-[var(--border-command)] bg-[var(--surface-command)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-hero)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-hover)] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeSecondaryLink(idx)}
                          aria-label="Remover link"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-[8px] border border-[var(--border)] bg-transparent px-3.5 py-2 text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-[8px] bg-[var(--primary)] px-4 py-2 text-[12px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] active:scale-[0.98] cursor-pointer"
              >
                {form.id ? 'Salvar alterações' : 'Criar ferramenta'}
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
