import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Save } from 'lucide-react';
import {
  buildToolsTsSource,
  copyToClipboard,
  type EditableTool,
} from '@/lib/hub';
import { downloadCatalogJson, readCatalogJsonFile } from '@/lib/catalog-io';
import { EditorToolbar } from './editor/EditorToolbar';
import { MissionsTab } from './editor/MissionsTab';
import { PhasesTab } from './editor/PhasesTab';
import { ToolFormModal } from './editor/ToolFormModal';
import { ToolsTab } from './editor/ToolsTab';
import type { CatalogEditorProps, EditorTab, ToolFormState } from './editor/types';
import { useCatalogDraft } from './editor/useCatalogDraft';

export function CatalogEditor({
  tools: savedTools,
  phases: savedPhases,
  missions: savedMissions,
  onChangeCatalog,
  onToolDeleted,
  onMissionDeleted,
  onResetCatalog,
  onNotify,
  onDirtyChange,
}: CatalogEditorProps) {
  const [subTab, setSubTab] = React.useState<EditorTab>('tools');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [phaseFilter, setPhaseFilter] = React.useState<string>('all');
  const [copiedTs, setCopiedTs] = React.useState(false);

  const [confirmDeleteToolId, setConfirmDeleteToolId] = React.useState<string | null>(null);
  const [confirmDeletePhaseId, setConfirmDeletePhaseId] = React.useState<string | null>(null);
  const [confirmDeleteMissionId, setConfirmDeleteMissionId] = React.useState<string | null>(null);

  const [toolModalOpen, setToolModalOpen] = React.useState(false);
  const [toolFormInitial, setToolFormInitial] = React.useState<ToolFormState | null>(null);

  const {
    tools,
    phases,
    missions,
    isDirty,
    setDraft,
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
  } = useCatalogDraft({
    savedTools,
    savedPhases,
    savedMissions,
    phaseFilter,
    onResetPhaseFilter: () => setPhaseFilter('all'),
    onChangeCatalog,
    onToolDeleted,
    onMissionDeleted,
    onNotify,
  });

  const onDirtyChangeRef = React.useRef(onDirtyChange);
  React.useEffect(() => {
    onDirtyChangeRef.current = onDirtyChange;
  }, [onDirtyChange]);

  React.useEffect(() => {
    onDirtyChangeRef.current?.(isDirty);
  }, [isDirty]);

  React.useEffect(() => {
    return () => {
      onDirtyChangeRef.current?.(false);
    };
  }, []);

  React.useEffect(() => {
    if (!copiedTs) return;
    const timer = window.setTimeout(() => setCopiedTs(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedTs]);

  const handleDiscard = () => {
    discardDraft();
    setConfirmDeleteToolId(null);
    setConfirmDeletePhaseId(null);
    setConfirmDeleteMissionId(null);
  };

  const handleExportJson = () => {
    downloadCatalogJson({ tools, phases, missions });
    onNotify({
      title: 'JSON exportado',
      detail: `${tools.length} ferramentas salvas`,
      icon: 'check',
    });
  };

  const handleImportJson = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const result = await readCatalogJsonFile(file);
    if (!result.ok) {
      onNotify({ title: result.title, detail: result.detail, icon: 'error' });
      return;
    }
    setDraft(result.data);
    onNotify({
      title: 'Catálogo importado',
      detail: `${result.data.tools.length} ferramentas carregadas`,
      icon: 'check',
    });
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

  const openNewToolModal = () => {
    setToolFormInitial({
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
      exclusiveGroup: '',
      usageNote: '',
      secondaryLinks: [],
    });
    setToolModalOpen(true);
  };

  const openEditToolModal = (tool: EditableTool) => {
    setToolFormInitial({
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
      exclusiveGroup: tool.exclusiveGroup ?? '',
      usageNote: tool.usageNote ?? '',
      secondaryLinks: (tool.secondaryLinks ?? []).map((link) => ({ ...link })),
    });
    setToolModalOpen(true);
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[var(--bg)] overflow-hidden">
      <EditorToolbar
        subTab={subTab}
        toolsCount={tools.length}
        phasesCount={phases.length}
        missionsCount={missions.length}
        isDirty={isDirty}
        copiedTs={copiedTs}
        onChangeTab={setSubTab}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onCopyToolsTs={handleCopyToolsTs}
        onResetCatalog={() => {
          onResetCatalog();
          setPhaseFilter('all');
        }}
        onDiscardDraft={handleDiscard}
        onCommitDraft={commitDraft}
      />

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
                  onClick={handleDiscard}
                  className="rounded-[6px] border border-[var(--border)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                >
                  Descartar
                </button>
                <button
                  type="button"
                  onClick={commitDraft}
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
            <ToolsTab
              tools={tools}
              phases={phases}
              searchQuery={searchQuery}
              phaseFilter={phaseFilter}
              confirmDeleteToolId={confirmDeleteToolId}
              onChangeSearch={setSearchQuery}
              onChangePhaseFilter={setPhaseFilter}
              onOpenNewTool={openNewToolModal}
              onOpenEditTool={openEditToolModal}
              onMoveToolPhase={moveToolPhase}
              onToggleToolCore={toggleToolCore}
              onRequestDeleteTool={setConfirmDeleteToolId}
              onDeleteTool={deleteTool}
            />
          )}

          {subTab === 'phases' && (
            <PhasesTab
              tools={tools}
              phases={phases}
              confirmDeletePhaseId={confirmDeletePhaseId}
              onMovePhase={movePhase}
              onSavePhase={savePhase}
              onRequestDeletePhase={setConfirmDeletePhaseId}
              onDeletePhase={deletePhase}
            />
          )}

          {subTab === 'missions' && (
            <MissionsTab
              tools={tools}
              missions={missions}
              confirmDeleteMissionId={confirmDeleteMissionId}
              onCreateMission={createMission}
              onSaveMission={saveMission}
              onRequestDeleteMission={setConfirmDeleteMissionId}
              onDeleteMission={deleteMission}
            />
          )}
        </div>
      </div>

      <ToolFormModal
        open={toolModalOpen}
        initialForm={toolFormInitial}
        phases={phases}
        missions={missions}
        onClose={() => setToolModalOpen(false)}
        onSave={saveToolForm}
      />
    </div>
  );
}
