import React from 'react';
import { MotionConfig, useReducedMotion } from 'motion/react';
import {
  matchesFilterMode,
  matchesToolSearch,
  STORAGE_KEYS,
  type CatalogData,
  type EditableTool,
  type FilterMode,
  type StackExportFormat,
  type ViewMode,
} from '@/lib/hub';
import { DEFAULT_CATALOG, useCatalog } from '@/hooks/useCatalog';
import { useNotifications } from '@/hooks/useNotifications';
import { useStack } from '@/hooks/useStack';
import { useTheme } from '@/hooks/useTheme';
import { BoardHeader, type VideoSubView } from './board/BoardHeader';
import { MobileTabBar } from './board/MobileTabBar';
import { CommandPalette } from './CommandPalette';
import { CompactList } from './CompactList';
import { HomeScreen } from './home/HomeScreen';
import { KanbanBoard } from './KanbanBoard';
import { StackCopyModal } from './StackCopyModal';
import { StatusFeedback } from './StatusFeedback';
import { ToolDrawer } from './ToolDrawer';
import { UnsavedDraftModal } from './modals/UnsavedDraftModal';

const LazyCatalogEditor = React.lazy(() =>
  import('./CatalogEditor').then((mod) => ({ default: mod.CatalogEditor })),
);

const loadMotionReferencesView = () =>
  import('./video/MotionReferencesView').then((mod) => ({
    default: mod.MotionReferencesView,
  }));

const loadVideoPlaybookView = () =>
  import('./video/VideoPlaybookView').then((mod) => ({
    default: mod.VideoPlaybookView,
  }));

const LazyMotionReferencesView = React.lazy(loadMotionReferencesView);
const LazyVideoPlaybookView = React.lazy(loadVideoPlaybookView);

function ReferencesSkeleton() {
  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[var(--bg)] overflow-hidden">
      <div className="shrink-0 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 sm:px-5 py-3 space-y-2.5">
        <div className="h-8 w-full max-w-[400px] animate-pulse rounded-[10px] bg-[var(--surface)]" />
        <div className="flex gap-1.5 overflow-hidden">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div
              key={idx}
              className="h-6 w-20 shrink-0 animate-pulse rounded-full bg-[var(--surface)]"
            />
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-hidden px-4 sm:px-5 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[220px] animate-pulse rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function PlaybookSkeleton() {
  return (
    <div className="flex-1 overflow-hidden bg-[var(--bg)] px-4 sm:px-6 py-5">
      <div className="mx-auto max-w-[960px] space-y-4">
        <div className="h-24 animate-pulse rounded-[12px] border border-[var(--border)] bg-[var(--surface)]" />
        <div className="h-56 animate-pulse rounded-[12px] border border-[var(--border)] bg-[var(--surface)]" />
      </div>
    </div>
  );
}

const MOTION_REFERENCES_COUNT = 131;

type ScreenMode = 'home' | 'board';
const MODAL_COOLDOWN_MS = 800;

export function ToolHub() {
  const prefersReducedMotion = useReducedMotion();
  const { theme, toggleTheme } = useTheme(prefersReducedMotion);
  const { catalog, setCatalog, resetCatalog, hydrated } = useCatalog();
  const {
    statusModal,
    statusModalOpenRef,
    openStatusModal,
    closeStatusModal,
    toasts,
    pushToast,
    dismissToast,
  } = useNotifications();

  const { tools, phases, missions } = catalog;
  const {
    stackIds,
    stackTools,
    stackPulseKey,
    toggleStack,
    addToStack,
    removeFromStack,
    clearStack,
    pruneToIds,
    removeIdSilently,
  } = useStack({ tools, hydrated, pushToast });

  const [screen, setScreen] = React.useState<ScreenMode>('home');
  const [activeFilter, setActiveFilter] = React.useState<FilterMode>('all');
  const [videoSubView, setVideoSubView] = React.useState<VideoSubView>('tools');
  const [cliOnly, setCliOnly] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [viewMode, setViewMode] = React.useState<ViewMode>('kanban');
  const [selectedTool, setSelectedTool] = React.useState<EditableTool | null>(null);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [copyModalOpen, setCopyModalOpen] = React.useState(false);
  const [draggingToolId, setDraggingToolId] = React.useState<string | null>(null);
  const [editorDirty, setEditorDirty] = React.useState(false);
  const [pendingExitAction, setPendingExitAction] = React.useState<(() => void) | null>(
    null,
  );

  const lastCopyModalOpenRef = React.useRef(0);
  const copyModalOpenRef = React.useRef(false);

  React.useEffect(() => {
    copyModalOpenRef.current = copyModalOpen;
  }, [copyModalOpen]);

  // Hydrate viewMode once
  React.useEffect(() => {
    try {
      const storedView = localStorage.getItem(STORAGE_KEYS.view);
      if (storedView === 'kanban' || storedView === 'list' || storedView === 'manage') {
        setViewMode(storedView);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Persist viewMode
  React.useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.view, viewMode);
    } catch {
      // Ignore storage write errors
    }
  }, [viewMode, hydrated]);

  // Global Cmd+K / Ctrl+K shortcut
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSelectedTool(null);
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleChangeCatalog = React.useCallback(
    (next: CatalogData) => {
      setCatalog(next);
      pruneToIds(new Set(next.tools.map((t) => t.id)));
      setSelectedTool((prev) =>
        prev ? (next.tools.find((t) => t.id === prev.id) ?? null) : null,
      );
    },
    [setCatalog, pruneToIds],
  );

  const handleToolDeleted = React.useCallback(
    (toolId: string) => {
      removeIdSilently(toolId);
      setSelectedTool((prev) => (prev?.id === toolId ? null : prev));
    },
    [removeIdSilently],
  );

  const handleMissionDeleted = React.useCallback((missionId: string) => {
    setActiveFilter((prev) => (prev === missionId ? 'all' : prev));
  }, []);

  const handleResetCatalog = React.useCallback(() => {
    const defaults = resetCatalog();
    pruneToIds(new Set(defaults.tools.map((t) => t.id)));
    setSelectedTool(null);
    setActiveFilter((prev) =>
      prev === 'all' ||
      prev === 'core-kit' ||
      DEFAULT_CATALOG.missions.some((m) => m.id === prev)
        ? prev
        : 'all',
    );
    pushToast({
      title: 'Catálogo restaurado',
      detail: 'Dados originais de tools.ts carregados.',
      icon: 'reset',
    });
  }, [resetCatalog, pruneToIds, pushToast]);

  const handleOpenCopyModal = React.useCallback(() => {
    if (stackTools.length === 0) return;
    if (statusModalOpenRef.current || copyModalOpenRef.current) return;
    const now = Date.now();
    if (now - lastCopyModalOpenRef.current < MODAL_COOLDOWN_MS) return;
    lastCopyModalOpenRef.current = now;
    copyModalOpenRef.current = true;
    setCopyModalOpen(true);
  }, [stackTools.length, statusModalOpenRef]);

  const handleCloseCopyModal = React.useCallback(() => {
    copyModalOpenRef.current = false;
    setCopyModalOpen(false);
  }, []);

  const handleStackCopied = React.useCallback(
    (details: {
      format: StackExportFormat;
      toolCount: number;
      commandCount: number;
      projectName: string;
    }) => {
      copyModalOpenRef.current = false;
      setCopyModalOpen(false);
      const formatLabel =
        details.format === 'markdown'
          ? 'Markdown'
          : details.format === 'prompt'
            ? 'Prompt para agente'
            : 'Comandos npx';

      const parts: string[] = [
        `${details.toolCount} ${details.toolCount === 1 ? 'ferramenta' : 'ferramentas'}`,
      ];
      if (details.commandCount > 0) {
        parts.push(
          `${details.commandCount} ${details.commandCount === 1 ? 'comando' : 'comandos'}`,
        );
      }
      const suffix = details.projectName ? ` para ${details.projectName}` : '';

      openStatusModal({
        title: 'Stack copiada',
        badge: formatLabel,
        description: `${parts.join(' e ')} copiadas para a área de transferência${suffix}.`,
        tone: 'success',
      });
    },
    [openStatusModal],
  );

  const handleStackCopyError = React.useCallback(() => {
    openStatusModal({
      title: 'Não foi possível copiar',
      badge: 'Área de transferência',
      description:
        'Seu navegador bloqueou a cópia automática. Selecione o texto no preview para copiar.',
      tone: 'error',
    });
  }, [openStatusModal]);

  const coreKitCount = React.useMemo(
    () => tools.filter((tool) => tool.isCoreKit).length,
    [tools],
  );

  const missionOptions = React.useMemo(
    () => [
      ...missions.map((mission) => ({
        id: mission.id as FilterMode,
        label: mission.label,
        count: tools.filter((tool) => tool.missions.includes(mission.id)).length,
      })),
      {
        id: 'core-kit' as FilterMode,
        label: `Kit Principal (${coreKitCount})`,
        count: coreKitCount,
      },
      {
        id: 'all' as FilterMode,
        label: 'Ver tudo',
        count: tools.length,
      },
    ],
    [missions, tools, coreKitCount],
  );

  const cliCount = React.useMemo(
    () =>
      tools.filter(
        (tool) => matchesFilterMode(tool, activeFilter) && Boolean(tool.installCmd),
      ).length,
    [tools, activeFilter],
  );

  const filteredTools = React.useMemo(
    () =>
      tools.filter(
        (tool) =>
          matchesFilterMode(tool, activeFilter) &&
          (!cliOnly || Boolean(tool.installCmd)) &&
          matchesToolSearch(tool, searchQuery, phases),
      ),
    [tools, phases, activeFilter, cliOnly, searchQuery],
  );

  const groupedTools = React.useMemo(() => {
    const groups: Record<string, EditableTool[]> = {};
    for (const phase of phases) {
      groups[phase.id] = [];
    }
    const fallbackId = phases[0]?.id;
    for (const tool of filteredTools) {
      if (groups[tool.phase]) {
        groups[tool.phase].push(tool);
      } else if (fallbackId) {
        groups[fallbackId].push(tool);
      }
    }
    return groups;
  }, [filteredTools, phases]);

  const homeMatches = React.useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    return tools.filter((tool) => matchesToolSearch(tool, q, phases));
  }, [tools, phases, searchQuery]);

  const homePreviewTools = React.useMemo(
    () => homeMatches.slice(0, 7),
    [homeMatches],
  );

  const runGuardedEditorExit = React.useCallback(
    (action: () => void) => {
      if (screen === 'board' && viewMode === 'manage' && editorDirty) {
        setPendingExitAction(() => action);
        return;
      }
      action();
    },
    [screen, viewMode, editorDirty],
  );

  const handleChangeViewMode = React.useCallback(
    (nextMode: ViewMode) => {
      if (nextMode === viewMode) return;
      if (viewMode === 'manage' && nextMode !== 'manage' && editorDirty) {
        setPendingExitAction(() => () => setViewMode(nextMode));
        return;
      }
      setViewMode(nextMode);
    },
    [viewMode, editorDirty],
  );

  const handleGoHome = React.useCallback(() => {
    runGuardedEditorExit(() => setScreen('home'));
  }, [runGuardedEditorExit]);

  const handleKeepEditing = React.useCallback(() => {
    setPendingExitAction(null);
  }, []);

  const handleDiscardAndLeave = React.useCallback(() => {
    const action = pendingExitAction;
    setPendingExitAction(null);
    setEditorDirty(false);
    action?.();
  }, [pendingExitAction]);

  React.useEffect(() => {
    if (activeFilter !== 'video-motion' && videoSubView !== 'tools') {
      setVideoSubView('tools');
    }
  }, [activeFilter, videoSubView]);

  // Preload video sub-views silently when the Vídeo e Motion mission is active
  React.useEffect(() => {
    if (activeFilter !== 'video-motion') return;
    const prefetch = () => {
      void loadMotionReferencesView();
      void loadVideoPlaybookView();
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(prefetch, { timeout: 600 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = globalThis.setTimeout(prefetch, 80);
    return () => globalThis.clearTimeout(timer);
  }, [activeFilter]);

  const handleSelectFilter = React.useCallback((filter: FilterMode) => {
    setActiveFilter(filter);
    if (filter !== 'video-motion') {
      setVideoSubView('tools');
    }
  }, []);

  const openMission = React.useCallback(
    (filter: FilterMode) => {
      runGuardedEditorExit(() => {
        handleSelectFilter(filter);
        setViewMode((prev) => (prev === 'manage' ? 'kanban' : prev));
        setScreen('board');
      });
    },
    [runGuardedEditorExit, handleSelectFilter],
  );

  const enterBoardWithSearch = React.useCallback(
    (query: string) => {
      runGuardedEditorExit(() => {
        setSearchQuery(query);
        handleSelectFilter('all');
        setViewMode((prev) => (prev === 'manage' ? 'kanban' : prev));
        setScreen('board');
      });
    },
    [runGuardedEditorExit, handleSelectFilter],
  );

  const activeMissionMeta =
    activeFilter !== 'all' && activeFilter !== 'core-kit'
      ? missions.find((mission) => mission.id === activeFilter) ?? null
      : null;

  const activeNarrativeTitle =
    viewMode === 'manage'
      ? 'Gerenciar catálogo'
      : activeMissionMeta
        ? activeMissionMeta.label
        : activeFilter === 'core-kit'
          ? 'Kit Principal'
          : 'Todas as ferramentas';

  const activeNarrativeSubtitle =
    viewMode === 'manage'
      ? 'Edite ferramentas, fases e missões com persistência automática em localStorage.'
      : activeMissionMeta
        ? activeMissionMeta.description
        : activeFilter === 'core-kit'
          ? `${coreKitCount} ferramentas essenciais selecionadas para começar qualquer projeto.`
          : `${tools.length} ferramentas organizadas nas ${phases.length} fases de execução.`;

  const hasActiveFilter =
    activeFilter !== 'all' || cliOnly || searchQuery.trim().length > 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh flex flex-col bg-[var(--bg)] text-[var(--text)]">
        {screen === 'home' ? (
          <HomeScreen
            theme={theme}
            hydrated={hydrated}
            prefersReducedMotion={prefersReducedMotion}
            searchQuery={searchQuery}
            phases={phases}
            missionOptions={missionOptions}
            homePreviewTools={homePreviewTools}
            homeTotalMatches={homeMatches.length}
            stackCount={stackTools.length}
            stackPulseKey={stackPulseKey}
            onChangeSearch={setSearchQuery}
            onResetHome={() => {
              setSearchQuery('');
              setActiveFilter('all');
            }}
            onOpenBoard={() => setScreen('board')}
            onOpenPalette={() => setPaletteOpen(true)}
            onSelectTool={setSelectedTool}
            onOpenMission={openMission}
            onEnterBoardWithSearch={enterBoardWithSearch}
            onToggleTheme={toggleTheme}
          />
        ) : (
          <div className="flex h-dvh flex-col overflow-hidden bg-[var(--bg)] pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-0">
            <BoardHeader
              theme={theme}
              viewMode={viewMode}
              videoSubView={videoSubView}
              motionReferencesCount={MOTION_REFERENCES_COUNT}
              searchQuery={searchQuery}
              activeFilter={activeFilter}
              activeNarrativeTitle={activeNarrativeTitle}
              activeNarrativeSubtitle={activeNarrativeSubtitle}
              hasActiveFilter={hasActiveFilter}
              cliOnly={cliOnly}
              cliCount={cliCount}
              filteredCount={filteredTools.length}
              totalCount={tools.length}
              missionOptions={missionOptions}
              stackCount={stackTools.length}
              stackPulseKey={stackPulseKey}
              onGoHome={handleGoHome}
              onChangeSearch={setSearchQuery}
              onOpenPalette={() => setPaletteOpen(true)}
              onChangeViewMode={handleChangeViewMode}
              onChangeVideoSubView={setVideoSubView}
              onSelectFilter={handleSelectFilter}
              onToggleCliOnly={() => setCliOnly((prev) => !prev)}
              onClearFilters={() => {
                handleSelectFilter('all');
                setCliOnly(false);
                setSearchQuery('');
              }}
              onOpenCopyModal={handleOpenCopyModal}
              onToggleTheme={toggleTheme}
            />

            {viewMode === 'manage' ? (
              <React.Suspense
                fallback={
                  <div className="flex flex-1 items-center justify-center bg-[var(--bg)] text-[13px] text-[var(--text-muted)]">
                    Carregando editor...
                  </div>
                }
              >
                <LazyCatalogEditor
                  tools={tools}
                  phases={phases}
                  missions={missions}
                  onChangeCatalog={handleChangeCatalog}
                  onToolDeleted={handleToolDeleted}
                  onMissionDeleted={handleMissionDeleted}
                  onResetCatalog={handleResetCatalog}
                  onNotify={pushToast}
                  onDirtyChange={setEditorDirty}
                />
              </React.Suspense>
            ) : activeFilter === 'video-motion' && videoSubView === 'references' ? (
              <React.Suspense fallback={<ReferencesSkeleton />}>
                <LazyMotionReferencesView onNotify={pushToast} />
              </React.Suspense>
            ) : activeFilter === 'video-motion' && videoSubView === 'playbook' ? (
              <React.Suspense fallback={<PlaybookSkeleton />}>
                <LazyVideoPlaybookView onNotify={pushToast} />
              </React.Suspense>
            ) : viewMode === 'kanban' ? (
              <KanbanBoard
                phases={phases}
                groupedTools={groupedTools}
                stackTools={stackTools}
                stackIds={stackIds}
                draggingToolId={draggingToolId}
                hasActiveFilter={hasActiveFilter}
                onOpenTool={setSelectedTool}
                onToggleStack={toggleStack}
                onAddToStack={addToStack}
                onRemoveFromStack={removeFromStack}
                onClearStack={clearStack}
                onOpenCopyModal={handleOpenCopyModal}
                onDragStateChange={setDraggingToolId}
                onNotify={pushToast}
              />
            ) : (
              <CompactList
                phases={phases}
                groupedTools={groupedTools}
                stackTools={stackTools}
                stackIds={stackIds}
                draggingToolId={draggingToolId}
                hasActiveFilter={hasActiveFilter}
                onOpenTool={setSelectedTool}
                onToggleStack={toggleStack}
                onAddToStack={addToStack}
                onRemoveFromStack={removeFromStack}
                onClearStack={clearStack}
                onOpenCopyModal={handleOpenCopyModal}
                onDragStateChange={setDraggingToolId}
                onNotify={pushToast}
              />
            )}

            <MobileTabBar
              viewMode={viewMode}
              paletteOpen={paletteOpen}
              stackOpen={copyModalOpen}
              stackCount={stackTools.length}
              stackPulseKey={stackPulseKey}
              onChangeViewMode={handleChangeViewMode}
              onOpenStack={handleOpenCopyModal}
              onOpenSearch={() => setPaletteOpen(true)}
            />
          </div>
        )}

        <CommandPalette
          open={paletteOpen}
          tools={tools}
          phases={phases}
          missions={missionOptions}
          stackIds={stackIds}
          initialQuery={screen === 'home' ? searchQuery : ''}
          onClose={() => setPaletteOpen(false)}
          onSelectTool={setSelectedTool}
          onSelectMission={openMission}
          onToggleStack={toggleStack}
          onApplySearch={enterBoardWithSearch}
        />

        <ToolDrawer
          tool={selectedTool}
          phases={phases}
          missions={missions}
          inStack={selectedTool ? stackIds.has(selectedTool.id) : false}
          onClose={() => setSelectedTool(null)}
          onToggleStack={toggleStack}
          onNotify={pushToast}
        />

        <StackCopyModal
          open={copyModalOpen}
          stackTools={stackTools}
          phases={phases}
          onClose={handleCloseCopyModal}
          onCopied={handleStackCopied}
          onCopyError={handleStackCopyError}
        />

        <StatusFeedback
          modal={statusModal}
          onCloseModal={closeStatusModal}
          toasts={toasts}
          onDismissToast={dismissToast}
        />

        <UnsavedDraftModal
          open={pendingExitAction !== null}
          onKeepEditing={handleKeepEditing}
          onDiscardAndLeave={handleDiscardAndLeave}
        />
      </div>
    </MotionConfig>
  );
}
