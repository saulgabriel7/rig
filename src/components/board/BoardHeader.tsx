import type React from 'react';
import { ArrowLeft, SlidersHorizontal, Terminal } from 'lucide-react';
import {
  AnimatedColumns3Icon,
  AnimatedLayersIcon,
  AnimatedListIcon,
  AnimatedMoonIcon,
  AnimatedSearchIcon,
  AnimatedSunIcon,
  AnimatedXIcon,
} from '../icons/AnimatedIcons';
import type { FilterMode, ThemeMode, ViewMode } from '@/lib/hub';
import { RigMark } from '../RigMark';
import type { MissionOptionItem } from '../home/HomeScreen';

export type VideoSubView = 'tools' | 'references' | 'playbook';

interface BoardHeaderProps {
  theme: ThemeMode;
  viewMode: ViewMode;
  videoSubView: VideoSubView;
  motionReferencesCount: number;
  searchQuery: string;
  activeFilter: FilterMode;
  activeNarrativeTitle: string;
  activeNarrativeSubtitle: string;
  hasActiveFilter: boolean;
  cliOnly: boolean;
  cliCount: number;
  filteredCount: number;
  totalCount: number;
  missionOptions: MissionOptionItem[];
  stackCount: number;
  stackPulseKey: number;
  onGoHome: () => void;
  onChangeSearch: (value: string) => void;
  onOpenPalette: () => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onChangeVideoSubView: (view: VideoSubView) => void;
  onSelectFilter: (filter: FilterMode) => void;
  onToggleCliOnly: () => void;
  onClearFilters: () => void;
  onOpenCopyModal: () => void;
  onToggleTheme: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

const VIEW_TABS: { id: ViewMode; label: string }[] = [
  { id: 'kanban', label: 'Kanban' },
  { id: 'list', label: 'Lista' },
  { id: 'manage', label: 'Editar' },
];

export function BoardHeader({
  theme,
  viewMode,
  videoSubView,
  motionReferencesCount,
  searchQuery,
  activeFilter,
  activeNarrativeTitle,
  activeNarrativeSubtitle,
  hasActiveFilter,
  cliOnly,
  cliCount,
  filteredCount,
  totalCount,
  missionOptions,
  stackCount,
  stackPulseKey,
  onGoHome,
  onChangeSearch,
  onOpenPalette,
  onChangeViewMode,
  onChangeVideoSubView,
  onSelectFilter,
  onToggleCliOnly,
  onClearFilters,
  onOpenCopyModal,
  onToggleTheme,
}: BoardHeaderProps) {
  const showVideoSubNav = viewMode !== 'manage' && activeFilter === 'video-motion';
  const showToolStats = viewMode !== 'manage' && (!showVideoSubNav || videoSubView === 'tools');
  return (
    <>
      {/* Primary Navbar */}
      <header className="shrink-0 z-30 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 border-b border-[var(--divider)] bg-[var(--bg)] px-4 sm:px-5 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onGoHome}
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
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Filtrar ferramentas..."
              aria-label="Filtrar ferramentas no quadro"
              className="flex-1 min-w-0 bg-transparent text-[12px] font-medium text-[var(--text-hero)] placeholder:font-normal placeholder:text-[var(--text-placeholder)] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                aria-label="Limpar filtro"
                className="rounded-[5px] p-0.5 text-[var(--text-muted)] hover:text-[var(--text-hero)] cursor-pointer"
              >
                <AnimatedXIcon className="h-3 w-3" strokeWidth={1.75} />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenPalette}
                className="shrink-0 rounded-[5px] border border-[var(--keycap-border)] bg-[var(--keycap-bg)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--keycap-text)] hover:border-[var(--border-hover)] cursor-pointer"
              >
                ⌘K
              </button>
            )}
          </div>
        </div>

        {/* Right controls */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Mobile search button */}
          <button
            type="button"
            onClick={onOpenPalette}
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
            {VIEW_TABS.map((tab) => {
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeViewMode(tab.id)}
                  aria-pressed={active}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-hero)]',
                  ].join(' ')}
                >
                  {tab.id === 'kanban' ? (
                    <AnimatedColumns3Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : tab.id === 'list' ? (
                    <AnimatedListIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Stack count pill in navbar */}
          <button
            type="button"
            disabled={stackCount === 0}
            onClick={onOpenCopyModal}
            aria-label={`Abrir preview da stack (${stackCount})`}
            className={[
              'hidden sm:inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[8px] border border-[var(--nav-stack-border)] bg-[var(--nav-stack-bg)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--nav-stack-text)] tabular-nums transition-colors',
              stackCount > 0
                ? 'cursor-pointer hover:border-[var(--border-hover)] hover:text-[var(--text-hero)]'
                : 'cursor-default opacity-75',
            ].join(' ')}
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

          {/* Theme toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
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

      {/* Narrative active mission title + Mission pills */}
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

          {showToolStats && (
            <div className="hidden sm:flex shrink-0 items-center gap-3 text-[11px] font-medium text-[var(--text-muted)]">
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-hero)] cursor-pointer"
                >
                  Limpar filtro
                </button>
              )}
              <span className="font-mono tabular-nums">
                {filteredCount} de {totalCount}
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
                  onClick={() => onSelectFilter(option.id)}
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

            {showToolStats && (
              <>
                <span className="h-4 w-px bg-[var(--divider)] shrink-0 mx-0.5" aria-hidden="true" />

                <button
                  type="button"
                  aria-pressed={cliOnly}
                  onClick={onToggleCliOnly}
                  className={[
                    'shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                    cliOnly
                      ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                      : 'border-[var(--pill-inactive-border)] bg-[var(--pill-inactive-bg)] text-[var(--text-secondary)] hover:border-[var(--pill-active-border)] hover:text-[var(--text-hero)]',
                  ].join(' ')}
                >
                  <Terminal className="h-3 w-3 opacity-85" strokeWidth={1.75} />
                  <span>Com CLI</span>
                  <span
                    className={[
                      'font-mono text-[10px] tabular-nums',
                      cliOnly ? 'opacity-80' : 'text-[var(--text-muted)]',
                    ].join(' ')}
                  >
                    {cliCount}
                  </span>
                </button>
              </>
            )}
          </div>
        )}

        {showVideoSubNav && (
          <div className="flex items-center gap-2 pt-0.5">
            <div
              role="tablist"
              aria-label="Seções de Vídeo e Motion"
              className="inline-flex items-center rounded-[8px] border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5"
            >
              {(
                [
                  { id: 'tools', label: 'Ferramentas' },
                  {
                    id: 'references',
                    label: `Referências (${motionReferencesCount})`,
                  },
                  { id: 'playbook', label: 'Playbook Lido' },
                ] as const
              ).map((tab) => {
                const active = videoSubView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeVideoSubView(tab.id)}
                    className={[
                      'inline-flex items-center rounded-[6px] border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap',
                      active
                        ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                        : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-hero)]',
                    ].join(' ')}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
