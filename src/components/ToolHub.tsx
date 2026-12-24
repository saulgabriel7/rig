import React from 'react';
import { flushSync } from 'react-dom';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AnimatedColumns3Icon,
  AnimatedLayersIcon,
  AnimatedListIcon,
  AnimatedMoonIcon,
  AnimatedSearchIcon,
  AnimatedSunIcon,
  AnimatedXIcon,
} from './icons/AnimatedIcons';
import { MISSIONS, PHASES, TOOLS } from '@/data/tools';
import {
  getPhaseMeta,
  matchesFilterMode,
  matchesToolSearch,
  STORAGE_KEYS,
  validateCatalogData,
  type CatalogData,
  type EditableTool,
  type FilterMode,
  type StackExportFormat,
  type ThemeMode,
  type ViewMode,
} from '@/lib/hub';
import { CatalogEditor } from './CatalogEditor';
import { CommandPalette } from './CommandPalette';
import { CompactList } from './CompactList';
import { HomeBackdrop } from './HomeBackdrop';
import { KanbanBoard } from './KanbanBoard';
import { RigMark } from './RigMark';
import { StackCopyModal } from './StackCopyModal';
import {
  StatusFeedback,
  type StatusModalState,
  type StatusToastItem,
} from './StatusFeedback';
import { ToolDrawer } from './ToolDrawer';

type ScreenMode = 'home' | 'board';

const DEFAULT_CATALOG: CatalogData = {
  tools: TOOLS,
  phases: PHASES,
  missions: MISSIONS,
};
const MODAL_COOLDOWN_MS = 800;
const TOAST_DEDUPE_MS = 1000;
const TOAST_DURATION_MS = 2800;
const TOAST_EXIT_MS = 160;
const STACK_ACTION_THROTTLE_MS = 300;
const EDITORIAL_EASE = [0.19, 1, 0.22, 1] as const;

const PILLS_CONTAINER_VARIANTS = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.34,
      staggerChildren: 0.05,
    },
  },
};

const PILL_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EDITORIAL_EASE },
  },
};

export function ToolHub() {
  const prefersReducedMotion = useReducedMotion();
  const [screen, setScreen] = React.useState<ScreenMode>('home');
  const [activeFilter, setActiveFilter] = React.useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [viewMode, setViewMode] = React.useState<ViewMode>('kanban');
  const [theme, setTheme] = React.useState<ThemeMode>('dark');
  const [catalog, setCatalog] = React.useState<CatalogData>(DEFAULT_CATALOG);
  const [stackOrder, setStackOrder] = React.useState<string[]>([]);
  const [stackPulseKey, setStackPulseKey] = React.useState(0);
  const [selectedTool, setSelectedTool] = React.useState<EditableTool | null>(null);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [copyModalOpen, setCopyModalOpen] = React.useState(false);
  const [statusModal, setStatusModal] = React.useState<StatusModalState | null>(null);
  const [toasts, setToasts] = React.useState<StatusToastItem[]>([]);
  const [draggingToolId, setDraggingToolId] = React.useState<string | null>(null);
  const [hydrated, setHydrated] = React.useState(false);

  const homeSearchRef = React.useRef<HTMLInputElement>(null);
  const toastIdRef = React.useRef(0);
  const toastTimersRef = React.useRef<Map<number, number>>(new Map());
  const lastToastRef = React.useRef<{ key: string; timestamp: number; id: number } | null>(null);
  const lastStackActionRef = React.useRef<Map<string, number>>(new Map());
  const lastCopyModalOpenRef = React.useRef(0);
  const lastStatusModalRef = React.useRef(0);
  const copyModalOpenRef = React.useRef(false);
  const statusModalOpenRef = React.useRef(false);
  const prevStackLengthRef = React.useRef(0);

  // Sync modal refs and clean up any pending toast timers on unmount
  React.useEffect(() => {
    if (prevStackLengthRef.current !== stackOrder.length) {
      if (hydrated) {
        setStackPulseKey((prev) => prev + 1);
      }
      prevStackLengthRef.current = stackOrder.length;
    }
  }, [stackOrder.length, hydrated]);

  React.useEffect(() => {
    copyModalOpenRef.current = copyModalOpen;
  }, [copyModalOpen]);

  React.useEffect(() => {
    statusModalOpenRef.current = statusModal !== null;
  }, [statusModal]);

  React.useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  // Hydrate client preferences from localStorage & document class
  React.useEffect(() => {
    try {
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'dark' : 'light');

      const storedView = localStorage.getItem(STORAGE_KEYS.view);
      if (storedView === 'kanban' || storedView === 'list' || storedView === 'manage') {
        setViewMode(storedView);
      }

      let activeCatalog = DEFAULT_CATALOG;
      const storedCatalog = localStorage.getItem(STORAGE_KEYS.catalog);
      if (storedCatalog) {
        const parsedCatalog = validateCatalogData(JSON.parse(storedCatalog));
        if (parsedCatalog) {
          activeCatalog = parsedCatalog;
          setCatalog(parsedCatalog);
        }
      }

      const validIds = new Set(activeCatalog.tools.map((t) => t.id));
      const storedStack = localStorage.getItem(STORAGE_KEYS.stack);
      if (storedStack) {
        const parsed = JSON.parse(storedStack);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (id): id is string => typeof id === 'string' && validIds.has(id),
          );
          setStackOrder(Array.from(new Set(valid)));
        }
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist catalog
  React.useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.catalog, JSON.stringify(catalog));
    } catch {
      // Ignore storage write errors
    }
  }, [catalog, hydrated]);

  // Persist stack
  React.useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.stack, JSON.stringify(stackOrder));
    } catch {
      // Ignore storage write errors
    }
  }, [stackOrder, hydrated]);

  // Persist view mode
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

  const toggleTheme = React.useCallback(
    (event?: React.MouseEvent<HTMLButtonElement>) => {
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';

      const applyTheme = () => {
        document.documentElement.classList.toggle('dark', next === 'dark');
        try {
          localStorage.setItem(STORAGE_KEYS.theme, next);
        } catch {
          // Ignore storage write errors
        }
        setTheme(next);
      };

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
        applyTheme();
        return;
      }

      const rect = event?.currentTarget?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 36;
      const y = rect ? rect.top + rect.height / 2 : 28;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      const transition = doc.startViewTransition(() => {
        flushSync(applyTheme);
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 900,
              easing: 'cubic-bezier(0.19, 1, 0.22, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => {
          // Fallback silently if transition is interrupted
        });
    },
    [theme, prefersReducedMotion],
  );

  const { tools, phases, missions } = catalog;
  const validToolIds = React.useMemo(() => new Set(tools.map((t) => t.id)), [tools]);
  const toolMap = React.useMemo(() => new Map(tools.map((t) => [t.id, t])), [tools]);

  const stackIds = React.useMemo(() => new Set(stackOrder), [stackOrder]);

  const stackTools = React.useMemo(
    () =>
      stackOrder
        .map((id) => toolMap.get(id))
        .filter((tool): tool is EditableTool => Boolean(tool)),
    [stackOrder, toolMap],
  );

  const clearAllToastTimers = React.useCallback(() => {
    for (const timer of toastTimersRef.current.values()) {
      window.clearTimeout(timer);
    }
    toastTimersRef.current.clear();
  }, []);

  const dismissToast = React.useCallback((id: number) => {
    const existingTimer = toastTimersRef.current.get(id);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      toastTimersRef.current.delete(id);
    }

    setToasts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, leaving: true } : item)),
    );

    const exitTimer = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      if (lastToastRef.current?.id === id) {
        lastToastRef.current = null;
      }
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, TOAST_EXIT_MS);
    toastTimersRef.current.set(id, exitTimer);
  }, []);

  const pushToast = React.useCallback(
    (toast: Omit<StatusToastItem, 'id'>) => {
      const now = Date.now();
      const key = `${toast.title}::${toast.detail ?? ''}`;
      const previous = lastToastRef.current;

      // Deduplicate identical toasts fired within 1000ms (restart current timer only)
      if (previous && previous.key === key && now - previous.timestamp < TOAST_DEDUPE_MS) {
        lastToastRef.current = { ...previous, timestamp: now };
        const existingTimer = toastTimersRef.current.get(previous.id);
        if (existingTimer !== undefined) {
          window.clearTimeout(existingTimer);
        }
        setToasts((prev) =>
          prev.map((item) =>
            item.id === previous.id ? { ...item, leaving: false } : item,
          ),
        );
        const nextTimer = window.setTimeout(() => {
          dismissToast(previous.id);
        }, TOAST_DURATION_MS);
        toastTimersRef.current.set(previous.id, nextTimer);
        return;
      }

      // Limit to at most 1 visible toast at a time and clear previous timers
      clearAllToastTimers();

      const id = ++toastIdRef.current;
      lastToastRef.current = { key, timestamp: now, id };
      setToasts([{ ...toast, id, leaving: false }]);

      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, TOAST_DURATION_MS);
      toastTimersRef.current.set(id, timer);
    },
    [clearAllToastTimers, dismissToast],
  );

  const canRunStackAction = React.useCallback((toolId: string) => {
    const now = Date.now();
    const last = lastStackActionRef.current.get(toolId) ?? 0;
    if (now - last < STACK_ACTION_THROTTLE_MS) return false;
    lastStackActionRef.current.set(toolId, now);
    return true;
  }, []);

  const handleToggleStack = React.useCallback(
    (toolId: string) => {
      if (!canRunStackAction(toolId)) return;
      const tool = toolMap.get(toolId);
      const alreadyInStack = stackIds.has(toolId);
      setStackOrder((prev) =>
        prev.includes(toolId)
          ? prev.filter((id) => id !== toolId)
          : [...prev, toolId],
      );
      if (tool) {
        pushToast({
          title: alreadyInStack ? 'Removida da stack' : 'Adicionada à stack',
          detail: tool.name,
          icon: 'layers',
        });
      }
    },
    [stackIds, toolMap, pushToast, canRunStackAction],
  );

  const handleAddToStack = React.useCallback(
    (toolId: string) => {
      if (!validToolIds.has(toolId)) return;
      if (!canRunStackAction(toolId)) return;
      const tool = toolMap.get(toolId);
      if (stackIds.has(toolId)) {
        if (tool) {
          pushToast({
            title: 'Já está na stack',
            detail: tool.name,
            icon: 'layers',
          });
        }
        return;
      }
      setStackOrder((prev) => (prev.includes(toolId) ? prev : [...prev, toolId]));
      if (tool) {
        pushToast({
          title: 'Adicionada à stack',
          detail: tool.name,
          icon: 'layers',
        });
      }
    },
    [stackIds, validToolIds, toolMap, pushToast, canRunStackAction],
  );

  const handleRemoveFromStack = React.useCallback(
    (toolId: string) => {
      if (!canRunStackAction(toolId)) return;
      const tool = toolMap.get(toolId);
      setStackOrder((prev) => prev.filter((id) => id !== toolId));
      if (tool) {
        pushToast({
          title: 'Removida da stack',
          detail: tool.name,
          icon: 'layers',
        });
      }
    },
    [toolMap, pushToast, canRunStackAction],
  );

  const handleChangeCatalog = React.useCallback((next: CatalogData) => {
    setCatalog(next);
    const nextIds = new Set(next.tools.map((t) => t.id));
    setStackOrder((prev) => prev.filter((id) => nextIds.has(id)));
    setSelectedTool((prev) =>
      prev ? (next.tools.find((t) => t.id === prev.id) ?? null) : null,
    );
  }, []);

  const handleToolDeleted = React.useCallback((toolId: string) => {
    setStackOrder((prev) => prev.filter((id) => id !== toolId));
    setSelectedTool((prev) => (prev?.id === toolId ? null : prev));
  }, []);

  const handleMissionDeleted = React.useCallback((missionId: string) => {
    setActiveFilter((prev) => (prev === missionId ? 'all' : prev));
  }, []);

  const handleResetCatalog = React.useCallback(() => {
    setCatalog(DEFAULT_CATALOG);
    try {
      localStorage.removeItem(STORAGE_KEYS.catalog);
    } catch {
      // Ignore storage errors
    }
    const defaultIds = new Set(DEFAULT_CATALOG.tools.map((t) => t.id));
    setStackOrder((prev) => prev.filter((id) => defaultIds.has(id)));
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
  }, [pushToast]);

  const handleClearStack = React.useCallback(() => {
    setStackOrder([]);
    pushToast({
      title: 'Novo projeto iniciado',
      detail: 'A stack anterior foi limpa.',
      icon: 'reset',
    });
  }, [pushToast]);

  const handleOpenCopyModal = React.useCallback(() => {
    if (stackTools.length === 0) return;
    if (statusModalOpenRef.current || copyModalOpenRef.current) return;
    const now = Date.now();
    if (now - lastCopyModalOpenRef.current < MODAL_COOLDOWN_MS) return;
    lastCopyModalOpenRef.current = now;
    copyModalOpenRef.current = true;
    setCopyModalOpen(true);
  }, [stackTools.length]);

  const handleCloseCopyModal = React.useCallback(() => {
    copyModalOpenRef.current = false;
    setCopyModalOpen(false);
  }, []);

  const handleCloseStatusModal = React.useCallback(() => {
    statusModalOpenRef.current = false;
    setStatusModal(null);
  }, []);

  const openStatusModal = React.useCallback((nextModal: StatusModalState) => {
    const now = Date.now();
    if (now - lastStatusModalRef.current < MODAL_COOLDOWN_MS) return;
    lastStatusModalRef.current = now;
    statusModalOpenRef.current = true;
    setStatusModal(nextModal);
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
      description: 'Seu navegador bloqueou a cópia automática. Selecione o texto no preview para copiar.',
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

  const filteredTools = React.useMemo(
    () =>
      tools.filter(
        (tool) =>
          matchesFilterMode(tool, activeFilter) &&
          matchesToolSearch(tool, searchQuery, phases),
      ),
    [tools, phases, activeFilter, searchQuery],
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

  // Live instant results on Home screen when typing
  const homePreviewTools = React.useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    return tools.filter((tool) => matchesToolSearch(tool, q, phases)).slice(0, 7);
  }, [tools, phases, searchQuery]);

  const homeTotalMatches = React.useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return 0;
    return tools.filter((tool) => matchesToolSearch(tool, q, phases)).length;
  }, [tools, phases, searchQuery]);

  const openMission = React.useCallback((filter: FilterMode) => {
    setActiveFilter(filter);
    setSearchQuery('');
    setViewMode((prev) => (prev === 'manage' ? 'kanban' : prev));
    setScreen('board');
  }, []);

  const enterBoardWithSearch = React.useCallback((query: string) => {
    setActiveFilter('all');
    setSearchQuery(query);
    setViewMode((prev) => (prev === 'manage' ? 'kanban' : prev));
    setScreen('board');
  }, []);

  const activeMissionMeta =
    activeFilter !== 'all' && activeFilter !== 'core-kit'
      ? missions.find((m) => m.id === activeFilter)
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
      ? 'Edite ferramentas, fases e missões em rascunho e salve quando estiver pronto.'
      : activeMissionMeta
        ? activeMissionMeta.description
        : activeFilter === 'core-kit'
          ? `${coreKitCount} ferramentas essenciais selecionadas para começar qualquer projeto.`
          : `${tools.length} ferramentas organizadas nas ${phases.length} fases de execução.`;

  const hasActiveFilter = activeFilter !== 'all' || searchQuery.trim().length > 0;

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-dvh flex flex-col bg-[var(--bg)] text-[var(--text)]">
      {screen === 'home' ? (
        /* =================================================================
           HOME / COMMAND ENTRY VIEW
        ================================================================= */
        <div className="relative flex min-h-dvh w-full flex-col bg-[var(--bg)]">
          <HomeBackdrop theme={theme} />

          {/* Top minimal navbar */}
          <motion.header
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
            className="relative z-10 flex items-center justify-between border-b border-[var(--divider)]/60 px-5 sm:px-8 py-4"
          >
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
              }}
              className="inline-flex items-center gap-2 text-[13px] font-medium tracking-[0.14em] uppercase text-[var(--text-hero)] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)] rounded-[8px] px-1.5 py-1"
            >
              <RigMark size={20} variant="small" className="shrink-0" />
              <span>RIG</span>
            </button>

            <div className="flex items-center gap-2">
              {hydrated && stackTools.length > 0 && (
                <button
                  type="button"
                  onClick={() => setScreen('board')}
                  className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--nav-stack-border)] bg-[var(--nav-stack-bg)]/80 backdrop-blur-md px-3 py-1.5 text-[12px] font-medium text-[var(--nav-stack-text)] transition-colors hover:border-[var(--border-hover)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]"
                >
                  <AnimatedLayersIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>
                    Stack (
                    <span
                      key={stackPulseKey}
                      className={[
                        'inline-block tabular-nums',
                        stackPulseKey > 0 ? 'animate-rig-count-pulse' : '',
                      ].join(' ')}
                    >
                      {stackTools.length}
                    </span>
                    )
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface-command)]/80 backdrop-blur-md text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)] cursor-pointer"
              >
                {theme === 'dark' ? (
                  <AnimatedSunIcon className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <AnimatedMoonIcon className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </motion.header>

          {/* Centered Command Console */}
          <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-12">
            <div className="w-full max-w-[760px] flex flex-col items-center text-center">
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.05, ease: EDITORIAL_EASE }}
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]"
              >
                Painel de planejamento
              </motion.p>

              <motion.h1
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.14, ease: EDITORIAL_EASE }}
                className="mt-4 text-[clamp(2.25rem,5.2vw,4rem)] font-bold leading-[1.02] tracking-[-0.036em] text-[var(--text-hero)] text-balance"
              >
                Olá, Saul. O que vamos construir hoje?
              </motion.h1>

              {/* Floating Command Search Bar (Liquid Glass) */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.26, ease: EDITORIAL_EASE }}
                className="relative mt-9 w-full max-w-[600px] text-left"
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    enterBoardWithSearch(searchQuery.trim());
                  }}
                  className="relative flex items-center gap-3 rounded-[12px] border border-[var(--border-command)] bg-[var(--surface-command)]/80 backdrop-blur-md px-4 py-3.5 shadow-[var(--shadow-command)] dark:shadow-[var(--shadow-command),inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors focus-within:border-[var(--border-hover)]"
                >
                  <AnimatedSearchIcon
                    className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                    strokeWidth={1.75}
                  />
                  <input
                    ref={homeSearchRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar ferramenta, categoria, fase ou tag..."
                    aria-label="Buscar ferramenta"
                    className="flex-1 bg-transparent text-[14px] font-medium text-[var(--text-hero)] placeholder:font-normal placeholder:text-[var(--text-placeholder)] focus:outline-none"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        homeSearchRef.current?.focus();
                      }}
                      aria-label="Limpar busca"
                      className="rounded-[5px] p-1 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                    >
                      <AnimatedXIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPaletteOpen(true)}
                      aria-label="Abrir busca rápida"
                      className="hidden sm:inline-flex items-center rounded-[5px] border border-[var(--keycap-border)] bg-[var(--keycap-bg)]/80 px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--keycap-text)] transition-colors hover:border-[var(--border-hover)] cursor-pointer"
                    >
                      ⌘K
                    </button>
                  )}
                </form>

                {/* Instant results dropdown while typing on Home */}
                <AnimatePresence>
                  {searchQuery.trim().length > 0 && (
                    <motion.div
                      key="home-search-dropdown"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                      className="absolute left-0 right-0 top-[calc(100%+8px)] z-20 overflow-hidden rounded-[12px] border border-[var(--border-command)] bg-[var(--surface-elevated)] shadow-[var(--shadow-elevated)]"
                    >
                      {homePreviewTools.length === 0 ? (
                        <div className="px-4 py-6 text-center text-[13px] text-[var(--text-muted)]">
                          Nenhuma ferramenta encontrada para &ldquo;{searchQuery.trim()}&rdquo;.
                        </div>
                      ) : (
                        <>
                          <ul className="divide-y divide-[var(--border-subtle)] max-h-[300px] overflow-y-auto subtle-scroll">
                            {homePreviewTools.map((tool) => {
                              const phase = getPhaseMeta(tool.phase, phases);
                              return (
                                <li key={tool.id}>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedTool(tool)}
                                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[var(--surface-hover)] cursor-pointer"
                                  >
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-2">
                                        <span className="truncate text-[13px] font-semibold text-[var(--text)]">
                                          {tool.name}
                                        </span>
                                        {tool.isCoreKit && (
                                          <span className="shrink-0 rounded-full bg-[var(--badge-bg)] px-2 py-0.5 text-[10px] font-medium leading-none text-[var(--badge-text)]">
                                            Kit principal
                                          </span>
                                        )}
                                      </div>
                                      <p className="truncate text-[11px] text-[var(--text-muted)] mt-0.5">
                                        {tool.shortDesc}
                                      </p>
                                    </div>
                                    <span className="shrink-0 text-[10px] font-medium text-[var(--text-muted)]">
                                      {phase.order}. {phase.shortLabel}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>

                          <button
                            type="button"
                            onClick={() => enterBoardWithSearch(searchQuery.trim())}
                            className="flex w-full items-center justify-between border-t border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                          >
                            <span>
                              Ver {homeTotalMatches}{' '}
                              {homeTotalMatches === 1 ? 'resultado' : 'resultados'} no quadro
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* 6 Quick Mission Pills */}
              <motion.div
                variants={PILLS_CONTAINER_VARIANTS}
                initial={prefersReducedMotion ? false : 'hidden'}
                animate="visible"
                className="mt-7 flex flex-wrap items-center justify-center gap-2 max-w-[680px]"
                aria-label="Missões rápidas"
              >
                {missionOptions.map((option) => {
                  const isViewAll = option.id === 'all';
                  const isCore = option.id === 'core-kit';
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      variants={PILL_ITEM_VARIANTS}
                      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                      onClick={() => openMission(option.id)}
                      className={[
                        'inline-flex items-center gap-2 rounded-full border backdrop-blur-md px-3.5 py-1.5 text-[12px] font-medium transition-colors duration-150 cursor-pointer',
                        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]',
                        isViewAll
                          ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-[var(--border-hover)]'
                          : 'border-[var(--pill-inactive-border)] bg-[var(--surface-command)]/60 text-[var(--text-secondary)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:border-[var(--pill-active-border)] hover:text-[var(--text-hero)]',
                      ].join(' ')}
                    >
                      <span>{option.label}</span>
                      {!isCore && (
                        <span
                          className={[
                            'font-mono text-[10px] tabular-nums',
                            isViewAll ? 'opacity-85' : 'text-[var(--text-muted)]',
                          ].join(' ')}
                        >
                          {option.count}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </motion.div>
            </div>
          </main>

          {/* Subtle bottom meta */}
          <motion.footer
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.75, delay: 0.2, ease: EDITORIAL_EASE }}
            className="relative z-10 mt-auto flex items-center justify-center border-t border-[var(--divider)]/60 px-5 py-4 text-[11px] font-medium text-[var(--text-muted)]"
          >
            <span className="inline-flex items-center gap-1.5">
              <span>Use</span>
              <kbd className="rounded-[5px] border border-[var(--keycap-border)] bg-[var(--keycap-bg)]/80 px-1.5 py-0.5 font-mono text-[10px] text-[var(--keycap-text)]">
                ⌘K
              </kbd>
              <span>para buscar de qualquer tela</span>
            </span>
          </motion.footer>
        </div>
      ) : (
        /* =================================================================
           BOARD / WORKSPACE VIEW (KANBAN OR COMPACT LIST)
        ================================================================= */
        <div className="flex h-dvh flex-col overflow-hidden bg-[var(--bg)]">
          {/* Primary Navbar */}
          <header className="shrink-0 z-30 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 border-b border-[var(--divider)] bg-[var(--bg)] px-4 sm:px-5 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setScreen('home')}
                aria-label="Voltar para a tela inicial"
                className="inline-flex items-center gap-2 rounded-[8px] border border-transparent px-2 py-1 text-[13px] font-medium tracking-[0.12em] uppercase text-[var(--text-hero)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface-hover)] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
                <RigMark size={18} variant="small" className="shrink-0" />
                <span>RIG</span>
              </button>

              <span className="hidden sm:inline-block h-4 w-px bg-[var(--divider)]" />

              {/* Inline quick filter input + ⌘K trigger */}
              <div className="hidden md:flex items-center gap-2 rounded-[12px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-1.5 w-[268px] xl:w-[330px] transition-colors focus-within:border-[var(--border-hover)]">
                <AnimatedSearchIcon className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filtrar ferramentas..."
                  aria-label="Filtrar ferramentas no quadro"
                  className="flex-1 min-w-0 bg-transparent text-[12px] font-medium text-[var(--text-hero)] placeholder:font-normal placeholder:text-[var(--text-placeholder)] focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Limpar filtro"
                    className="rounded-[5px] p-0.5 text-[var(--text-muted)] hover:text-[var(--text-hero)] cursor-pointer"
                  >
                    <AnimatedXIcon className="h-3 w-3" strokeWidth={1.75} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPaletteOpen(true)}
                    className="shrink-0 rounded-[5px] border border-[var(--keycap-border)] bg-[var(--keycap-bg)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--keycap-text)] hover:border-[var(--border-hover)] cursor-pointer"
                  >
                    ⌘K
                  </button>
                )}
              </div>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-2">
              {/* Mobile search button */}
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Buscar ferramentas"
                className="inline-flex md:hidden h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] cursor-pointer"
              >
                <AnimatedSearchIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>

              {/* Kanban / List / Editar segmented toggle */}
              <div
                role="group"
                aria-label="Alternar visualização"
                className="inline-flex items-center rounded-[8px] border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('kanban')}
                  aria-pressed={viewMode === 'kanban'}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer',
                    viewMode === 'kanban'
                      ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-hero)]',
                  ].join(' ')}
                >
                  <AnimatedColumns3Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Kanban</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-pressed={viewMode === 'list'}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer',
                    viewMode === 'list'
                      ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-hero)]',
                  ].join(' ')}
                >
                  <AnimatedListIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Lista</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('manage')}
                  aria-pressed={viewMode === 'manage'}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer',
                    viewMode === 'manage'
                      ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-hero)]',
                  ].join(' ')}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Editar</span>
                </button>
              </div>

              {/* Stack count pill in navbar (opens copy preview when non-empty) */}
              <button
                type="button"
                disabled={stackTools.length === 0}
                onClick={handleOpenCopyModal}
                aria-label={`Abrir preview da stack (${stackTools.length})`}
                className={[
                  'hidden sm:inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--nav-stack-border)] bg-[var(--nav-stack-bg)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--nav-stack-text)] tabular-nums transition-colors',
                  stackTools.length > 0
                    ? 'cursor-pointer hover:border-[var(--border-hover)] hover:text-[var(--text-hero)]'
                    : 'cursor-default opacity-75',
                ].join(' ')}
              >
                <AnimatedLayersIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>
                  Stack (
                  <span
                    key={stackPulseKey}
                    className={[
                      'inline-block tabular-nums',
                      stackPulseKey > 0 ? 'animate-rig-count-pulse' : '',
                    ].join(' ')}
                  >
                    {stackTools.length}
                  </span>
                  )
                </span>
              </button>

              {/* Theme toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)] cursor-pointer"
              >
                {theme === 'dark' ? (
                  <AnimatedSunIcon className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <AnimatedMoonIcon className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </header>

          {/* Narrative active mission title (single Source Serif 4 usage) + Mission pills */}
          <div className="shrink-0 border-b border-[var(--divider)] bg-[var(--bg)] px-4 sm:px-5 pt-3.5 pb-2.5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <div className="min-w-0">
                <h1 className="font-serif text-[28px] sm:text-[32px] font-normal leading-[1.25] tracking-[-0.015em] text-[var(--text-hero)]">
                  {activeNarrativeTitle}
                </h1>
                <p className="mt-0.5 truncate text-[12px] text-[var(--text-muted)]">
                  {activeNarrativeSubtitle}
                </p>
              </div>

              {viewMode !== 'manage' && (
                <div className="hidden sm:flex shrink-0 items-center gap-3 text-[11px] font-medium text-[var(--text-muted)]">
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFilter('all');
                        setSearchQuery('');
                      }}
                      className="text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-hero)] cursor-pointer"
                    >
                      Limpar filtro
                    </button>
                  )}
                  <span className="font-mono tabular-nums">
                    {filteredTools.length} de {tools.length}
                  </span>
                </div>
              )}
            </div>

            {viewMode !== 'manage' && (
              <div
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
                role="group"
                aria-label="Filtrar por missão"
              >
                {missionOptions.map((option) => {
                  const isActive = activeFilter === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveFilter(option.id)}
                      className={[
                        'shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                        isActive
                          ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                          : 'border-[var(--pill-inactive-border)] bg-[var(--pill-inactive-bg)] text-[var(--text-secondary)] hover:border-[var(--pill-active-border)] hover:text-[var(--text-hero)]',
                      ].join(' ')}
                    >
                      <span>{option.label}</span>
                      {option.id !== 'core-kit' && (
                        <span
                          className={[
                            'font-mono text-[10px] tabular-nums',
                            isActive ? 'opacity-80' : 'text-[var(--text-muted)]',
                          ].join(' ')}
                        >
                          {option.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Main View Content */}
          {viewMode === 'manage' ? (
            <CatalogEditor
              tools={tools}
              phases={phases}
              missions={missions}
              onChangeCatalog={handleChangeCatalog}
              onToolDeleted={handleToolDeleted}
              onMissionDeleted={handleMissionDeleted}
              onResetCatalog={handleResetCatalog}
              onNotify={pushToast}
            />
          ) : viewMode === 'kanban' ? (
            <KanbanBoard
              phases={phases}
              groupedTools={groupedTools}
              stackTools={stackTools}
              stackIds={stackIds}
              draggingToolId={draggingToolId}
              hasActiveFilter={hasActiveFilter}
              onOpenTool={setSelectedTool}
              onToggleStack={handleToggleStack}
              onAddToStack={handleAddToStack}
              onRemoveFromStack={handleRemoveFromStack}
              onClearStack={handleClearStack}
              onOpenCopyModal={handleOpenCopyModal}
              onDragStateChange={setDraggingToolId}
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
              onToggleStack={handleToggleStack}
              onAddToStack={handleAddToStack}
              onRemoveFromStack={handleRemoveFromStack}
              onClearStack={handleClearStack}
              onOpenCopyModal={handleOpenCopyModal}
              onDragStateChange={setDraggingToolId}
            />
          )}
        </div>
      )}

      {/* Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette
        open={paletteOpen}
        tools={tools}
        phases={phases}
        missions={missionOptions}
        stackIds={stackIds}
        initialQuery={screen === 'home' ? searchQuery : ''}
        onClose={() => setPaletteOpen(false)}
        onSelectTool={(tool) => setSelectedTool(tool)}
        onSelectMission={(mission) => openMission(mission)}
        onToggleStack={handleToggleStack}
        onApplySearch={(q) => enterBoardWithSearch(q)}
      />

      {/* Detail Slide-over Drawer */}
      <ToolDrawer
        tool={selectedTool}
        phases={phases}
        missions={missions}
        inStack={selectedTool ? stackIds.has(selectedTool.id) : false}
        onClose={() => setSelectedTool(null)}
        onToggleStack={handleToggleStack}
        onNotify={pushToast}
      />

      {/* Stack Copy Preview Modal */}
      <StackCopyModal
        open={copyModalOpen}
        stackTools={stackTools}
        phases={phases}
        onClose={handleCloseCopyModal}
        onCopied={handleStackCopied}
        onCopyError={handleStackCopyError}
      />

      {/* Visual Status Modal & Toasts */}
      <StatusFeedback
        modal={statusModal}
        onCloseModal={handleCloseStatusModal}
        toasts={toasts}
        onDismissToast={dismissToast}
      />
    </div>
    </MotionConfig>
  );
}
