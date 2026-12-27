import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  AnimatedLayersIcon,
  AnimatedMoonIcon,
  AnimatedSearchIcon,
  AnimatedSunIcon,
  AnimatedXIcon,
} from '../icons/AnimatedIcons';
import {
  getPhaseMeta,
  type EditablePhase,
  type EditableTool,
  type FilterMode,
  type ThemeMode,
} from '@/lib/hub';
import { HomeBackdrop } from '../HomeBackdrop';
import { RigMark } from '../RigMark';
import { CoreKitBadge } from '../ui/CoreKitBadge';
import { KbdKey } from '../ui/KbdKey';

export interface MissionOptionItem {
  id: FilterMode;
  label: string;
  count: number;
}

interface HomeScreenProps {
  theme: ThemeMode;
  hydrated: boolean;
  prefersReducedMotion: boolean | null;
  searchQuery: string;
  phases: EditablePhase[];
  missionOptions: MissionOptionItem[];
  homePreviewTools: EditableTool[];
  homeTotalMatches: number;
  stackCount: number;
  stackPulseKey: number;
  onChangeSearch: (value: string) => void;
  onResetHome: () => void;
  onOpenBoard: () => void;
  onOpenPalette: () => void;
  onSelectTool: (tool: EditableTool) => void;
  onOpenMission: (filter: FilterMode) => void;
  onEnterBoardWithSearch: (query: string) => void;
  onToggleTheme: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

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

export function HomeScreen({
  theme,
  hydrated,
  prefersReducedMotion,
  searchQuery,
  phases,
  missionOptions,
  homePreviewTools,
  homeTotalMatches,
  stackCount,
  stackPulseKey,
  onChangeSearch,
  onResetHome,
  onOpenBoard,
  onOpenPalette,
  onSelectTool,
  onOpenMission,
  onEnterBoardWithSearch,
  onToggleTheme,
}: HomeScreenProps) {
  const homeSearchRef = React.useRef<HTMLInputElement>(null);

  return (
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
          onClick={onResetHome}
          className="inline-flex items-center gap-2 text-[13px] font-medium tracking-[0.14em] uppercase text-[var(--text-hero)] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)] rounded-[8px] px-1.5 py-1"
        >
          <RigMark size={20} variant="small" className="shrink-0" />
          <span>RIG</span>
        </button>

        <div className="flex items-center gap-2">
          {hydrated && stackCount > 0 && (
            <button
              type="button"
              onClick={onOpenBoard}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[8px] border border-[var(--nav-stack-border)] bg-[var(--nav-stack-bg)]/80 backdrop-blur-md px-3 py-1.5 text-[12px] font-medium text-[var(--nav-stack-text)] transition-colors hover:border-[var(--border-hover)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]"
            >
              <AnimatedLayersIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span className="whitespace-nowrap">
                Stack (
                <span
                  key={stackPulseKey}
                  className={[
                    'inline-block tabular-nums',
                    stackPulseKey > 0 ? 'animate-rig-count-pulse' : '',
                  ].join(' ')}
                >
                  {stackCount}
                </span>
                )
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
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

          {/* Floating Command Search Bar */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.26, ease: EDITORIAL_EASE }}
            className="relative mt-9 w-full max-w-[600px] text-left"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onEnterBoardWithSearch(searchQuery.trim());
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
                onChange={(e) => onChangeSearch(e.target.value)}
                placeholder="Buscar ferramenta, categoria, fase ou tag..."
                aria-label="Buscar ferramenta"
                className="flex-1 bg-transparent text-[14px] font-medium text-[var(--text-hero)] placeholder:font-normal placeholder:text-[var(--text-placeholder)] focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    onChangeSearch('');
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
                  onClick={onOpenPalette}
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
                                onClick={() => onSelectTool(tool)}
                                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[var(--surface-hover)] cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="truncate text-[13px] font-semibold text-[var(--text)]">
                                      {tool.name}
                                    </span>
                                    {tool.isCoreKit && <CoreKitBadge />}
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
                        onClick={() => onEnterBoardWithSearch(searchQuery.trim())}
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

          {/* Quick Mission Pills */}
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
                  onClick={() => onOpenMission(option.id)}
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
          <KbdKey className="bg-[var(--keycap-bg)]/80">⌘K</KbdKey>
          <span>para buscar de qualquer tela</span>
        </span>
      </motion.footer>
    </div>
  );
}
