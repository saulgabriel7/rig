import React from 'react';
import { motion } from 'motion/react';
import {
  Columns3,
  Layers,
  List,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import type { ViewMode } from '@/lib/hub';

interface MobileTabBarProps {
  viewMode: ViewMode;
  paletteOpen: boolean;
  stackOpen: boolean;
  stackCount: number;
  stackPulseKey: number;
  onChangeViewMode: (mode: ViewMode) => void;
  onOpenStack: () => void;
  onOpenSearch: () => void;
}

type TabKey = ViewMode | 'stack' | 'search';

export function MobileTabBar({
  viewMode,
  paletteOpen,
  stackOpen,
  stackCount,
  stackPulseKey,
  onChangeViewMode,
  onOpenStack,
  onOpenSearch,
}: MobileTabBarProps) {
  const activeKey: TabKey = paletteOpen
    ? 'search'
    : stackOpen
      ? 'stack'
      : viewMode;

  const tabs: {
    key: TabKey;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    badge?: number;
    disabled?: boolean;
    onClick: () => void;
  }[] = [
    {
      key: 'kanban',
      label: 'Kanban',
      icon: Columns3,
      onClick: () => onChangeViewMode('kanban'),
    },
    {
      key: 'list',
      label: 'Lista',
      icon: List,
      onClick: () => onChangeViewMode('list'),
    },
    {
      key: 'stack',
      label: 'Stack',
      icon: Layers,
      badge: stackCount > 0 ? stackCount : undefined,
      disabled: stackCount === 0,
      onClick: onOpenStack,
    },
    {
      key: 'manage',
      label: 'Editar',
      icon: SlidersHorizontal,
      onClick: () => onChangeViewMode('manage'),
    },
    {
      key: 'search',
      label: 'Buscar',
      icon: Search,
      onClick: onOpenSearch,
    },
  ];

  return (
    <nav
      aria-label="Navegação principal mobile"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div
        className={[
          'pointer-events-auto grid w-full max-w-[400px] grid-cols-5 items-center gap-0.5 rounded-full p-1.5',
          'backdrop-blur-2xl saturate-150',
          'border border-[#cbd6e6]/90 bg-white/84 shadow-[0_12px_32px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.92)]',
          'dark:border-white/14 dark:bg-[#0b111e]/82 dark:shadow-[0_14px_36px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)]',
        ].join(' ')}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeKey === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={tab.onClick}
              disabled={tab.disabled}
              aria-current={isActive ? 'page' : undefined}
              aria-label={
                tab.key === 'stack'
                  ? `Abrir stack (${stackCount})`
                  : tab.label
              }
              className={[
                'relative flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 px-1 transition-colors select-none',
                'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]',
                tab.disabled
                  ? 'opacity-45 cursor-not-allowed text-[var(--text-muted)]'
                  : isActive
                    ? 'cursor-pointer text-[#2563eb] dark:text-[#60a5fa]'
                    : 'cursor-pointer text-[var(--text-secondary)] active:scale-[0.95]',
              ].join(' ')}
            >
              {isActive && (
                <motion.span
                  layoutId="rig-mobile-tab-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-[#0f172a]/[0.08] dark:bg-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                  aria-hidden="true"
                />
              )}

              <span className="relative z-10 flex items-center justify-center">
                <Icon
                  className="h-[18px] w-[18px]"
                  strokeWidth={isActive ? 2.1 : 1.75}
                />
                {tab.badge !== undefined && (
                  <span
                    key={stackPulseKey}
                    className={[
                      'absolute -top-1.5 -right-2.5 inline-flex h-[15px] min-w-[15px] items-center justify-center rounded-full px-1 font-mono text-[9px] font-semibold tabular-nums leading-none',
                      'bg-[#2563eb] text-white dark:bg-[#60a5fa] dark:text-[#03050a]',
                      stackPulseKey > 0 ? 'animate-rig-count-pulse' : '',
                    ].join(' ')}
                  >
                    {tab.badge}
                  </span>
                )}
              </span>

              <span className="relative z-10 text-[10px] font-medium leading-none tracking-[-0.01em] truncate max-w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
