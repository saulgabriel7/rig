import React from 'react';
import {
  generateUniqueId,
  getPhaseMeta,
  isValidHttpUrl,
  type CatalogData,
  type EditableMission,
  type EditablePhase,
  type EditableTool,
} from '@/lib/hub';
import type { StatusToastItem } from '../StatusFeedback';
import type { MissionDraftState, PhaseDraftState, ToolFormState } from './types';

interface UseCatalogDraftOptions {
  savedTools: EditableTool[];
  savedPhases: EditablePhase[];
  savedMissions: EditableMission[];
  phaseFilter: string;
  onResetPhaseFilter: () => void;
  onChangeCatalog: (next: CatalogData) => void;
  onToolDeleted: (toolId: string) => void;
  onMissionDeleted: (missionId: string) => void;
  onNotify: (toast: Omit<StatusToastItem, 'id'>) => void;
}

export function useCatalogDraft({
  savedTools,
  savedPhases,
  savedMissions,
  phaseFilter,
  onResetPhaseFilter,
  onChangeCatalog,
  onToolDeleted,
  onMissionDeleted,
  onNotify,
}: UseCatalogDraftOptions) {
  const [draft, setDraftState] = React.useState<CatalogData>(() => ({
    tools: savedTools,
    phases: savedPhases,
    missions: savedMissions,
  }));
  const [isDirty, setIsDirty] = React.useState(false);

  const savedRef = React.useRef({ savedTools, savedPhases, savedMissions });

  React.useEffect(() => {
    const prev = savedRef.current;
    if (
      prev.savedTools !== savedTools ||
      prev.savedPhases !== savedPhases ||
      prev.savedMissions !== savedMissions
    ) {
      savedRef.current = { savedTools, savedPhases, savedMissions };
      setDraftState({
        tools: savedTools,
        phases: savedPhases,
        missions: savedMissions,
      });
      setIsDirty(false);
    }
  }, [savedTools, savedPhases, savedMissions]);

  React.useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const updateDraft = React.useCallback((next: CatalogData) => {
    setDraftState(next);
    setIsDirty(true);
  }, []);

  const commitDraft = React.useCallback(() => {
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
    setIsDirty(false);
    onNotify({
      title: 'Alterações salvas',
      detail: `${draft.tools.length} ferramentas · ${draft.phases.length} fases · ${draft.missions.length} missões`,
      icon: 'check',
    });
  }, [isDirty, draft, savedTools, savedMissions, onToolDeleted, onMissionDeleted, onChangeCatalog, onNotify]);

  const discardDraft = React.useCallback(() => {
    setDraftState({
      tools: savedTools,
      phases: savedPhases,
      missions: savedMissions,
    });
    setIsDirty(false);
    onNotify({
      title: 'Alterações descartadas',
      detail: 'Rascunho revertido para o catálogo salvo.',
      icon: 'reset',
    });
  }, [savedTools, savedPhases, savedMissions, onNotify]);

  const { tools, phases, missions } = draft;

  const saveToolForm = (
    toolForm: ToolFormState,
  ): { ok: true } | { ok: false; error: string } => {
    const name = toolForm.name.trim();
    const primaryUrl = toolForm.primaryUrl.trim();
    if (!name) return { ok: false, error: 'Informe o nome da ferramenta.' };
    if (!isValidHttpUrl(primaryUrl)) {
      return { ok: false, error: 'Informe uma URL principal válida (http:// ou https://).' };
    }

    const cleanedSecondary = toolForm.secondaryLinks
      .map((link) => ({ label: link.label.trim(), url: link.url.trim() }))
      .filter((link) => link.label.length > 0 && link.url.length > 0);

    for (const link of cleanedSecondary) {
      if (!isValidHttpUrl(link.url)) {
        return { ok: false, error: `URL secundária inválida em "${link.label}".` };
      }
    }

    const tags = toolForm.tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    const shortDesc = toolForm.shortDesc.trim() || 'Referência adicionada ao catálogo.';
    const fullDesc = toolForm.fullDesc.trim() || shortDesc;
    const installCmd = toolForm.installCmd.trim();
    const exclusiveGroup = toolForm.exclusiveGroup.trim();
    const usageNote = toolForm.usageNote.trim();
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
        ...(exclusiveGroup ? { exclusiveGroup } : {}),
        ...(usageNote ? { usageNote } : {}),
      };
      updateDraft({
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
        ...(exclusiveGroup ? { exclusiveGroup } : {}),
        ...(usageNote ? { usageNote } : {}),
      };
      updateDraft({
        tools: [created, ...tools],
        phases,
        missions,
      });
      onNotify({ title: 'Ferramenta criada', detail: name, icon: 'check' });
    }

    return { ok: true };
  };

  const moveToolPhase = (tool: EditableTool, nextPhaseId: string) => {
    if (tool.phase === nextPhaseId) return;
    const targetPhase = getPhaseMeta(nextPhaseId, phases);
    updateDraft({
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

  const toggleToolCore = (tool: EditableTool) => {
    const nextCore = !tool.isCoreKit;
    updateDraft({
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

  const deleteTool = (tool: EditableTool) => {
    updateDraft({
      tools: tools.filter((item) => item.id !== tool.id),
      phases,
      missions,
    });
    onNotify({ title: 'Ferramenta excluída', detail: tool.name, icon: 'reset' });
  };

  const movePhase = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= phases.length) return;
    const copy = [...phases];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reordered = copy.map((phase, idx) => ({ ...phase, order: idx + 1 }));
    updateDraft({ tools, phases: reordered, missions });
    onNotify({
      title: 'Ordem das fases atualizada',
      detail: moved.shortLabel,
      icon: 'layers',
    });
  };

  const savePhase = (phaseId: string, phaseDraft: PhaseDraftState) => {
    const label = phaseDraft.label.trim();
    if (!label) return false;
    const shortLabel = phaseDraft.shortLabel.trim() || label;
    updateDraft({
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
    onNotify({ title: 'Fase atualizada', detail: shortLabel, icon: 'check' });
    return true;
  };

  const deletePhase = (phase: EditablePhase) => {
    if (phases.length <= 1) return;
    const remaining = phases
      .filter((p) => p.id !== phase.id)
      .map((p, idx) => ({ ...p, order: idx + 1 }));
    const fallbackId = remaining[0].id;
    const updatedTools = tools.map((tool) =>
      tool.phase === phase.id ? { ...tool, phase: fallbackId } : tool,
    );
    updateDraft({ tools: updatedTools, phases: remaining, missions });
    if (phaseFilter === phase.id) onResetPhaseFilter();
    onNotify({ title: 'Fase excluída', detail: phase.shortLabel, icon: 'reset' });
  };

  const createMission = (newMissionDraft: MissionDraftState) => {
    const label = newMissionDraft.label.trim();
    if (!label) return false;
    const existingIds = new Set([...missions.map((m) => m.id), 'all', 'core-kit']);
    const id = generateUniqueId(label, existingIds);
    const created: EditableMission = {
      id,
      label,
      description: newMissionDraft.description.trim(),
    };
    updateDraft({
      tools,
      phases,
      missions: [...missions, created],
    });
    onNotify({ title: 'Missão criada', detail: label, icon: 'check' });
    return true;
  };

  const saveMission = (missionId: string, missionDraft: MissionDraftState) => {
    const label = missionDraft.label.trim();
    if (!label) return false;
    updateDraft({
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
    onNotify({ title: 'Missão atualizada', detail: label, icon: 'check' });
    return true;
  };

  const deleteMission = (mission: EditableMission) => {
    updateDraft({
      tools: tools.map((tool) => ({
        ...tool,
        missions: tool.missions.filter((id) => id !== mission.id),
      })),
      phases,
      missions: missions.filter((m) => m.id !== mission.id),
    });
    onNotify({ title: 'Missão excluída', detail: mission.label, icon: 'reset' });
  };

  return {
    tools,
    phases,
    missions,
    isDirty,
    setDraft: updateDraft,
    commitDraft,
    discardDraft,
    saveToolForm,
    moveToolPhase,
    toggleToolCore,
    deleteTool,
    movePhase,
    savePhase,
    deletePhase,
    createMission,
    saveMission,
    deleteMission,
  };
}
