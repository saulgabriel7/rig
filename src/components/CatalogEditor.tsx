import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  Check,
  ChevronDown,
  Code2,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { SecondaryLink } from '@/data/tools';
import {
  buildToolsTsSource,
  copyToClipboard,
  generateUniqueId,
  getDomainLabel,
  getPhaseMeta,
  isValidHttpUrl,
  matchesToolSearch,
  validateCatalogData,
  type CatalogData,
  type EditableMission,
  type EditablePhase,
  type EditableTool,
} from '@/lib/hub';
import type { StatusToastItem } from './StatusFeedback';

type EditorTab = 'tools' | 'phases' | 'missions';

interface CatalogEditorProps {
  tools: EditableTool[];
  phases: EditablePhase[];
  missions: EditableMission[];
  onChangeCatalog: (next: CatalogData) => void;
  onToolDeleted: (toolId: string) => void;
  onMissionDeleted: (missionId: string) => void;
  onResetCatalog: () => void;
  onNotify: (toast: Omit<StatusToastItem, 'id'>) => void;
}

interface ToolFormState {
  id: string | null;
  name: string;
  primaryUrl: string;
  shortDesc: string;
  fullDesc: string;
  phase: string;
  missions: string[];
  tagsInput: string;
  isCoreKit: boolean;
  installCmd: string;
  secondaryLinks: SecondaryLink[];
}

export function CatalogEditor({
  tools: savedTools,
  phases: savedPhases,
  missions: savedMissions,
  onChangeCatalog,
  onToolDeleted,
  onMissionDeleted,
  onResetCatalog,
  onNotify,
}: CatalogEditorProps) {
  const [draft, setDraft] = React.useState<CatalogData>(() => ({
    tools: savedTools,
    phases: savedPhases,
    missions: savedMissions,
  }));
  const [subTab, setSubTab] = React.useState<EditorTab>('tools');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [phaseFilter, setPhaseFilter] = React.useState<string>('all');
  const [copiedTs, setCopiedTs] = React.useState(false);
  const [confirmReset, setConfirmReset] = React.useState(false);

  const savedSnapshot = React.useMemo(
    () => JSON.stringify({ tools: savedTools, phases: savedPhases, missions: savedMissions }),
    [savedTools, savedPhases, savedMissions],
  );
  const draftSnapshot = React.useMemo(() => JSON.stringify(draft), [draft]);
  const isDirty = draftSnapshot !== savedSnapshot;
  const prevSavedRef = React.useRef(savedSnapshot);

  React.useEffect(() => {
    if (prevSavedRef.current !== savedSnapshot) {
      prevSavedRef.current = savedSnapshot;
      setDraft({ tools: savedTools, phases: savedPhases, missions: savedMissions });
    }
  }, [savedSnapshot, savedTools, savedPhases, savedMissions]);

  React.useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const { tools, phases, missions } = draft;

  const handleCommitDraft = () => {
    if (!isDirty) return;
    const nextToolIds = new Set(draft.tools.map((t) => t.id));
    const nextMissionIds = new Set(draft.missions.map((m) => m.id));
    for (const tool of savedTools) {
      if (!nextToolIds.has(tool.id)) onToolDeleted(tool.id);
    }
    for (const mission of savedMissions) {
      if (!nextMissionIds.has(mission.id)) onMissionDeleted(mission.id);
    }
    onChangeCatalog(draft);
    onNotify({
      title: 'Alterações salvas',
      detail: `${draft.tools.length} ferramentas salvas no catálogo`,
      icon: 'check',
    });
  };

  const handleDiscardDraft = () => {
    setDraft({ tools: savedTools, phases: savedPhases, missions: savedMissions });
    setEditingPhaseId(null);
    setEditingMissionId(null);
    setNewMissionOpen(false);
    setConfirmDeleteToolId(null);
    setConfirmDeletePhaseId(null);
    setConfirmDeleteMissionId(null);
    onNotify({
      title: 'Alterações descartadas',
      detail: 'O rascunho voltou ao último estado salvo.',
      icon: 'reset',
    });
  };

  // Confirm delete states
  const [confirmDeleteToolId, setConfirmDeleteToolId] = React.useState<string | null>(null);
  const [confirmDeleteMissionId, setConfirmDeleteMissionId] = React.useState<string | null>(null);
  const [confirmDeletePhaseId, setConfirmDeletePhaseId] = React.useState<string | null>(null);

  // Tool modal state
  const [toolModalOpen, setToolModalOpen] = React.useState(false);
  const [toolForm, setToolForm] = React.useState<ToolFormState | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Inline phase edit
  const [editingPhaseId, setEditingPhaseId] = React.useState<string | null>(null);
  const [phaseDraft, setPhaseDraft] = React.useState<{
    label: string;
    shortLabel: string;
    description: string;
  }>({ label: '', shortLabel: '', description: '' });

  // Inline mission edit / create
  const [editingMissionId, setEditingMissionId] = React.useState<string | null>(null);
  const [missionDraft, setMissionDraft] = React.useState<{
    label: string;
    description: string;
  }>({ label: '', description: '' });
  const [newMissionOpen, setNewMissionOpen] = React.useState(false);
  const [newMissionDraft, setNewMissionDraft] = React.useState({
    label: '',
    description: '',
  });

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!copiedTs) return;
    const timer = window.setTimeout(() => setCopiedTs(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedTs]);

  React.useEffect(() => {
    if (!toolModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setToolModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toolModalOpen]);

  const filteredTools = React.useMemo(
    () =>
      tools.filter((tool) => {
        if (phaseFilter !== 'all' && tool.phase !== phaseFilter) return false;
        return matchesToolSearch(tool, searchQuery, phases);
      }),
    [tools, phases, phaseFilter, searchQuery],
  );

  // Utility bar actions
  const handleExportJson = () => {
    const payload: CatalogData = { tools, phases, missions };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rig-catalog.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify({
      title: 'JSON exportado',
      detail: `${tools.length} ferramentas salvas`,
      icon: 'check',
    });
  };

  const handleImportJson = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? ''));
        const validated = validateCatalogData(parsed);
        if (!validated) {
          onNotify({
            title: 'Arquivo inválido',
            detail: 'Estrutura esperada: tools, phases e missions.',
            icon: 'error',
          });
          return;
        }
        setDraft(validated);
        onNotify({
          title: 'Catálogo importado',
          detail: `${validated.tools.length} ferramentas carregadas`,
          icon: 'check',
        });
      } catch {
        onNotify({
          title: 'Erro ao importar JSON',
          detail: 'Verifique se o arquivo é um JSON válido.',
          icon: 'error',
        });
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleCopyToolsTs = async () => {
    const source = buildToolsTsSource({ tools, phases, missions });
    const ok = await copyToClipboard(source);
    if (ok) {
      setCopiedTs(true);
      onNotify({
        title: 'tools.ts copiado',
        detail: 'Pronto para colar em src/data/tools.ts',
        icon: 'terminal',
      });
    } else {
      onNotify({
        title: 'Não foi possível copiar',
        detail: 'Permissão negada pelo navegador.',
        icon: 'error',
      });
    }
  };

  // Tool actions
  const openNewToolModal = () => {
    setFormError(null);
    setToolForm({
      id: null,
      name: '',
      primaryUrl: 'https://',
      shortDesc: '',
      fullDesc: '',
      phase: phaseFilter !== 'all' ? phaseFilter : (phases[0]?.id ?? ''),
      missions: [],
      tagsInput: '',
      isCoreKit: false,
      installCmd: '',
      secondaryLinks: [],
    });
    setToolModalOpen(true);
  };

  const openEditToolModal = (tool: EditableTool) => {
    setFormError(null);
    setToolForm({
      id: tool.id,
      name: tool.name,
      primaryUrl: tool.primaryUrl,
      shortDesc: tool.shortDesc,
      fullDesc: tool.fullDesc,
      phase: tool.phase,
      missions: [...tool.missions],
      tagsInput: tool.tags.join(', '),
      isCoreKit: tool.isCoreKit,
      installCmd: tool.installCmd ?? '',
      secondaryLinks: (tool.secondaryLinks ?? []).map((link) => ({ ...link })),
    });
    setToolModalOpen(true);
  };

  const handleSaveTool = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!toolForm) return;

    const name = toolForm.name.trim();
    const primaryUrl = toolForm.primaryUrl.trim();
    if (!name) {
      setFormError('Informe o nome da ferramenta.');
      return;
    }
    if (!isValidHttpUrl(primaryUrl)) {
      setFormError('Informe uma URL principal válida (http:// ou https://).');
      return;
    }

    const cleanedSecondary = toolForm.secondaryLinks
      .map((link) => ({ label: link.label.trim(), url: link.url.trim() }))
      .filter((link) => link.label.length > 0 && link.url.length > 0);

    for (const link of cleanedSecondary) {
      if (!isValidHttpUrl(link.url)) {
        setFormError(`URL secundária inválida em "${link.label}".`);
        return;
      }
    }

    const tags = toolForm.tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    const shortDesc = toolForm.shortDesc.trim() || 'Referência adicionada ao catálogo.';
    const fullDesc = toolForm.fullDesc.trim() || shortDesc;
    const installCmd = toolForm.installCmd.trim();
    const phaseId = phases.some((p) => p.id === toolForm.phase)
      ? toolForm.phase
      : (phases[0]?.id ?? toolForm.phase);

    if (toolForm.id) {
      const updated: EditableTool = {
        id: toolForm.id,
        name,
        primaryUrl,
        shortDesc,
        fullDesc,
        phase: phaseId,
        missions: toolForm.missions,
        tags,
        isCoreKit: toolForm.isCoreKit,
        ...(cleanedSecondary.length > 0 ? { secondaryLinks: cleanedSecondary } : {}),
        ...(installCmd ? { installCmd } : {}),
      };
      setDraft({
        tools: tools.map((item) => (item.id === toolForm.id ? updated : item)),
        phases,
        missions,
      });
      onNotify({ title: 'Ferramenta atualizada', detail: name, icon: 'check' });
    } else {
      const existingIds = new Set(tools.map((item) => item.id));
      const id = generateUniqueId(name, existingIds);
      const created: EditableTool = {
        id,
        name,
        primaryUrl,
        shortDesc,
        fullDesc,
        phase: phaseId,
        missions: toolForm.missions,
        tags,
        isCoreKit: toolForm.isCoreKit,
        ...(cleanedSecondary.length > 0 ? { secondaryLinks: cleanedSecondary } : {}),
        ...(installCmd ? { installCmd } : {}),
      };
      setDraft({
        tools: [created, ...tools],
        phases,
        missions,
      });
      onNotify({ title: 'Ferramenta criada', detail: name, icon: 'check' });
    }

    setToolModalOpen(false);
    setToolForm(null);
  };

  const handleMoveToolPhase = (tool: EditableTool, nextPhaseId: string) => {
    if (tool.phase === nextPhaseId) return;
    const targetPhase = getPhaseMeta(nextPhaseId, phases);
    setDraft({
      tools: tools.map((item) =>
        item.id === tool.id ? { ...item, phase: nextPhaseId } : item,
      ),
      phases,
      missions,
    });
    onNotify({
      title: `Movida para ${targetPhase.shortLabel}`,
      detail: tool.name,
      icon: 'layers',
    });
  };

  const handleToggleToolCore = (tool: EditableTool) => {
    const nextCore = !tool.isCoreKit;
    setDraft({
      tools: tools.map((item) =>
        item.id === tool.id ? { ...item, isCoreKit: nextCore } : item,
      ),
      phases,
      missions,
    });
    onNotify({
      title: nextCore ? 'Adicionada ao Kit Principal' : 'Removida do Kit Principal',
      detail: tool.name,
      icon: 'check',
    });
  };

  const handleDeleteTool = (tool: EditableTool) => {
    setDraft({
      tools: tools.filter((item) => item.id !== tool.id),
      phases,
      missions,
    });
    setConfirmDeleteToolId(null);
    onNotify({ title: 'Ferramenta excluída', detail: tool.name, icon: 'reset' });
  };

  // Phase actions
  const handleMovePhase = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= phases.length) return;
    const copy = [...phases];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reordered = copy.map((phase, idx) => ({ ...phase, order: idx + 1 }));
    setDraft({ tools, phases: reordered, missions });
    onNotify({ title: 'Ordem das fases atualizada', detail: moved.shortLabel, icon: 'layers' });
  };

  const startEditPhase = (phase: EditablePhase) => {
    setEditingPhaseId(phase.id);
    setPhaseDraft({
      label: phase.label,
      shortLabel: phase.shortLabel,
      description: phase.description,
    });
  };

  const handleSavePhase = (phaseId: string) => {
    const label = phaseDraft.label.trim();
    if (!label) return;
    const shortLabel = phaseDraft.shortLabel.trim() || label;
    setDraft({
      tools,
      phases: phases.map((phase) =>
        phase.id === phaseId
          ? {
              ...phase,
              label,
              shortLabel,
              description: phaseDraft.description.trim(),
            }
          : phase,
      ),
      missions,
    });
    setEditingPhaseId(null);
    onNotify({ title: 'Fase atualizada', detail: shortLabel, icon: 'check' });
  };

  const handleDeletePhase = (phase: EditablePhase) => {
    if (phases.length <= 1) return;
    const remaining = phases
      .filter((p) => p.id !== phase.id)
      .map((p, idx) => ({ ...p, order: idx + 1 }));
    const fallbackId = remaining[0].id;
    const updatedTools = tools.map((tool) =>
      tool.phase === phase.id ? { ...tool, phase: fallbackId } : tool,
    );
    setDraft({ tools: updatedTools, phases: remaining, missions });
    if (phaseFilter === phase.id) setPhaseFilter('all');
    setConfirmDeletePhaseId(null);
    onNotify({ title: 'Fase excluída', detail: phase.shortLabel, icon: 'reset' });
  };

  // Mission actions
  const handleCreateMission = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const label = newMissionDraft.label.trim();
    if (!label) return;
    const existingIds = new Set([...missions.map((m) => m.id), 'all', 'core-kit']);
    const id = generateUniqueId(label, existingIds);
    const created: EditableMission = {
      id,
      label,
      description: newMissionDraft.description.trim(),
    };
    setDraft({
      tools,
      phases,
      missions: [...missions, created],
    });
    setNewMissionDraft({ label: '', description: '' });
    setNewMissionOpen(false);
    onNotify({ title: 'Missão criada', detail: label, icon: 'check' });
  };

  const startEditMission = (mission: EditableMission) => {
    setEditingMissionId(mission.id);
    setMissionDraft({
      label: mission.label,
      description: mission.description,
    });
  };

  const handleSaveMission = (missionId: string) => {
    const label = missionDraft.label.trim();
    if (!label) return;
    setDraft({
      tools,
      phases,
      missions: missions.map((mission) =>
        mission.id === missionId
          ? {
              ...mission,
              label,
              description: missionDraft.description.trim(),
            }
          : mission,
      ),
    });
    setEditingMissionId(null);
    onNotify({ title: 'Missão atualizada', detail: label, icon: 'check' });
  };

  const handleDeleteMission = (mission: EditableMission) => {
    setDraft({
      tools: tools.map((tool) => ({
        ...tool,
        missions: tool.missions.filter((id) => id !== mission.id),
      })),
      phases,
      missions: missions.filter((m) => m.id !== mission.id),
    });
    setConfirmDeleteMissionId(null);
    onNotify({ title: 'Missão excluída', detail: mission.label, icon: 'reset' });
  };

  const toggleFormMission = (missionId: string) => {
    setToolForm((prev) => {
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
    setToolForm((prev) =>
      prev
        ? { ...prev, secondaryLinks: [...prev.secondaryLinks, { label: '', url: 'https://' }] }
        : prev,
    );
  };

  const updateSecondaryLink = (index: number, field: 'label' | 'url', value: string) => {
    setToolForm((prev) => {
      if (!prev) return prev;
      const next = prev.secondaryLinks.map((link, i) =>
        i === index ? { ...link, [field]: value } : link,
      );
      return { ...prev, secondaryLinks: next };
    });
  };

  const removeSecondaryLink = (index: number) => {
    setToolForm((prev) =>
      prev
        ? { ...prev, secondaryLinks: prev.secondaryLinks.filter((_, i) => i !== index) }
        : prev,
    );
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[var(--bg)] overflow-hidden">
      {/* Top Editor Toolbar: sub-tabs + backup/export actions */}
      <div className="shrink-0 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 sm:px-5 py-3">
        {/* Sub-tabs */}
        <div
          role="tablist"
          aria-label="Seções do editor"
          className="inline-flex items-center gap-1 self-start rounded-[8px] border border-[var(--border)] bg-[var(--bg)] p-0.5"
        >
          {(
            [
              { id: 'tools', label: 'Ferramentas', count: tools.length },
              { id: 'phases', label: 'Fases', count: phases.length },
              { id: 'missions', label: 'Missões', count: missions.length },
            ] as const
          ).map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={[
                  'inline-flex items-center gap-1.5 rounded-[6px] border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-hero)]',
                ].join(' ')}
              >
                <span>{tab.label}</span>
                <span
                  className={[
                    'font-mono text-[10px] tabular-nums',
                    active ? 'opacity-80' : 'text-[var(--text-muted)]',
                  ].join(' ')}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Backup / Export / Restore utility bar */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
            aria-label="Selecionar arquivo JSON para importar"
          />

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer active:scale-[0.98]"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Exportar JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer active:scale-[0.98]"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Importar JSON</span>
          </button>

          <button
            type="button"
            onClick={handleCopyToolsTs}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer active:scale-[0.98]"
          >
            {copiedTs ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Code2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="font-mono text-[11px]">Copiar tools.ts</span>
              </>
            )}
          </button>

          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1">
              <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                Restaurar original?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetCatalog();
                  setConfirmReset(false);
                  setPhaseFilter('all');
                }}
                className="rounded-[5px] bg-[var(--primary)] px-2 py-0.5 text-[11px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] cursor-pointer"
              >
                Sim
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-[5px] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
              >
                Não
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-transparent px-2.5 py-1.5 text-[12px] font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Restaurar padrão</span>
            </button>
          )}

          <span className="hidden sm:inline-block h-4 w-px bg-[var(--divider)]" />

          {isDirty && (
            <button
              type="button"
              onClick={handleDiscardDraft}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-transparent px-2.5 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
            >
              <span>Descartar</span>
            </button>
          )}

          <button
            type="button"
            disabled={!isDirty}
            onClick={handleCommitDraft}
            className={[
              'inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[12px] font-medium transition-all duration-150',
              isDirty
                ? 'bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] active:scale-[0.98] cursor-pointer'
                : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] opacity-60 cursor-not-allowed',
            ].join(' ')}
          >
            <Save className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{isDirty ? 'Salvar alterações' : 'Salvo'}</span>
          </button>
        </div>
      </div>

      {/* Unsaved draft banner */}
      <AnimatePresence>
        {isDirty && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="shrink-0 overflow-hidden border-b border-[var(--border-command)] bg-[var(--surface-command)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-2">
              <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--text-hero)]">
                <span className="h-2 w-2 rounded-full bg-blue-500" aria-hidden="true" />
                <span>Você tem alterações não salvas no rascunho.</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDiscardDraft}
                  className="rounded-[6px] border border-[var(--border)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                >
                  Descartar
                </button>
                <button
                  type="button"
                  onClick={handleCommitDraft}
                  className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--primary)] px-3 py-1 text-[11px] font-medium text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] cursor-pointer"
                >
                  <Save className="h-3 w-3" strokeWidth={1.75} />
                  <span>Salvar alterações</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Editor Body */}
      <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll px-4 sm:px-5 py-4">
        <div className="mx-auto max-w-[1160px] space-y-4">
          {subTab === 'tools' && (
            <>
              {/* Filter bar + Add button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-2">
                  <div className="flex flex-1 max-w-[380px] items-center gap-2 rounded-[10px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-2 focus-within:border-[var(--border-hover)]">
                    <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar no catálogo..."
                      className="flex-1 min-w-0 bg-transparent text-[13px] font-medium text-[var(--text-hero)] placeholder:font-normal placeholder:text-[var(--text-placeholder)] focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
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
                      onChange={(e) => setPhaseFilter(e.target.value)}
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
                  onClick={openNewToolModal}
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
                    {filteredTools.map((tool) => {
                      const confirming = confirmDeleteToolId === tool.id;
                      return (
                        <li
                          key={tool.id}
                          className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[var(--surface-hover)]"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[13px] font-semibold text-[var(--text)]">
                                {tool.name}
                              </span>
                              {tool.isCoreKit && (
                                <span className="inline-flex items-center rounded-full bg-[var(--badge-bg)] px-2 py-0.5 text-[10px] font-medium leading-none text-[var(--badge-text)]">
                                  Kit principal
                                </span>
                              )}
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
                                onChange={(e) => handleMoveToolPhase(tool, e.target.value)}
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
                              onClick={() => handleToggleToolCore(tool)}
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
                              onClick={() => openEditToolModal(tool)}
                              className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border)] bg-transparent px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)] cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" strokeWidth={1.75} />
                              <span>Editar</span>
                            </button>

                            {confirming ? (
                              <div className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-1">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTool(tool)}
                                  className="rounded-[5px] bg-[var(--primary)] px-2 py-0.5 text-[10px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] cursor-pointer"
                                >
                                  Excluir
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteToolId(null)}
                                  className="rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-hero)] cursor-pointer"
                                >
                                  Não
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteToolId(tool.id)}
                                aria-label={`Excluir ${tool.name}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </>
          )}

          {subTab === 'phases' && (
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
                  const confirming = confirmDeletePhaseId === phase.id;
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
                                  setPhaseDraft((prev) => ({
                                    ...prev,
                                    shortLabel: e.target.value,
                                  }))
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
                                setPhaseDraft((prev) => ({
                                  ...prev,
                                  description: e.target.value,
                                }))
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
                              onClick={() => handleSavePhase(phase.id)}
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
                              onClick={() => handleMovePhase(index, -1)}
                              disabled={index === 0}
                              aria-label={`Subir fase ${phase.label}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-[var(--border)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                            >
                              <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMovePhase(index, 1)}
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
                            {phases.length > 1 &&
                              (confirming ? (
                                <div className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-1">
                                  <button
                                    type="button"
                                    onClick={() => handleDeletePhase(phase)}
                                    className="rounded-[5px] bg-[var(--primary)] px-2 py-0.5 text-[10px] font-medium text-[var(--primary-fg)] cursor-pointer"
                                  >
                                    Excluir
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeletePhaseId(null)}
                                    className="rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] cursor-pointer"
                                  >
                                    Não
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeletePhaseId(phase.id)}
                                  aria-label={`Excluir fase ${phase.label}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-muted)] hover:border-[var(--border)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)] cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                                </button>
                              ))}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {subTab === 'missions' && (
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
                  onSubmit={handleCreateMission}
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
                          setNewMissionDraft((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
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
                  const confirming = confirmDeleteMissionId === mission.id;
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
                                  setMissionDraft((prev) => ({
                                    ...prev,
                                    label: e.target.value,
                                  }))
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
                                  setMissionDraft((prev) => ({
                                    ...prev,
                                    description: e.target.value,
                                  }))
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
                              onClick={() => handleSaveMission(mission.id)}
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

                            {confirming ? (
                              <div className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-1">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMission(mission)}
                                  className="rounded-[5px] bg-[var(--primary)] px-2 py-0.5 text-[10px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] cursor-pointer"
                                >
                                  Excluir
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteMissionId(null)}
                                  className="rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] cursor-pointer"
                                >
                                  Não
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMissionId(mission.id)}
                                aria-label={`Excluir missão ${mission.label}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-muted)] hover:border-[var(--border)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Tool Modal */}
      <AnimatePresence>
        {toolModalOpen && toolForm && (
          <div
            key="tool-form-modal"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rig-tool-form-title"
          >
            <motion.div
              onClick={() => setToolModalOpen(false)}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-black/55 dark:bg-black/72 backdrop-blur-[2px]"
            />

            <motion.form
              onSubmit={handleSaveTool}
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
                  {toolForm.id ? 'Editar ferramenta' : 'Nova ferramenta'}
                </h2>
                <button
                  type="button"
                  onClick={() => setToolModalOpen(false)}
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
                      value={toolForm.name}
                      onChange={(e) => {
                        setFormError(null);
                        setToolForm((prev) => (prev ? { ...prev, name: e.target.value } : prev));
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
                        value={toolForm.phase}
                        onChange={(e) =>
                          setToolForm((prev) => (prev ? { ...prev, phase: e.target.value } : prev))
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
                    value={toolForm.primaryUrl}
                    onChange={(e) => {
                      setFormError(null);
                      setToolForm((prev) =>
                        prev ? { ...prev, primaryUrl: e.target.value } : prev,
                      );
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
                    value={toolForm.shortDesc}
                    onChange={(e) =>
                      setToolForm((prev) =>
                        prev ? { ...prev, shortDesc: e.target.value } : prev,
                      )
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
                    value={toolForm.fullDesc}
                    onChange={(e) =>
                      setToolForm((prev) =>
                        prev ? { ...prev, fullDesc: e.target.value } : prev,
                      )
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
                      value={toolForm.tagsInput}
                      onChange={(e) =>
                        setToolForm((prev) =>
                          prev ? { ...prev, tagsInput: e.target.value } : prev,
                        )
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
                      value={toolForm.installCmd}
                      onChange={(e) =>
                        setToolForm((prev) =>
                          prev ? { ...prev, installCmd: e.target.value } : prev,
                        )
                      }
                      placeholder="npx skills add ..."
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
                      const active = toolForm.missions.includes(mission.id);
                      return (
                        <button
                          key={mission.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleFormMission(mission.id)}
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
                    aria-checked={toolForm.isCoreKit}
                    onClick={() =>
                      setToolForm((prev) =>
                        prev ? { ...prev, isCoreKit: !prev.isCoreKit } : prev,
                      )
                    }
                    className={[
                      'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer',
                      toolForm.isCoreKit
                        ? 'border-[var(--primary)] bg-[var(--primary)]'
                        : 'border-[var(--border-strong)] bg-[var(--surface)]',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'inline-block h-4 w-4 rounded-full transition-transform',
                        toolForm.isCoreKit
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

                  {toolForm.secondaryLinks.length > 0 && (
                    <ul className="mt-2 space-y-2">
                      {toolForm.secondaryLinks.map((link, idx) => (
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
                  onClick={() => setToolModalOpen(false)}
                  className="rounded-[8px] border border-[var(--border)] bg-transparent px-3.5 py-2 text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-[8px] bg-[var(--primary)] px-4 py-2 text-[12px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] active:scale-[0.98] cursor-pointer"
                >
                  {toolForm.id ? 'Salvar alterações' : 'Criar ferramenta'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
