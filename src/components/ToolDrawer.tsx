import React from 'react';
import { ArrowUpRight, Terminal } from 'lucide-react';
import {
  AnimatedCheckIcon,
  AnimatedCopyIcon,
  AnimatedPlusIcon,
  AnimatedXIcon,
} from './icons/AnimatedIcons';
import {
  copyToClipboard,
  getDomainLabel,
  getGroupedToolLinks,
  getPhaseMeta,
  type EditableMission,
  type EditablePhase,
  type EditableTool,
} from '@/lib/hub';

interface ToolDrawerProps {
  tool: EditableTool | null;
  phases: EditablePhase[];
  missions: EditableMission[];
  inStack: boolean;
  onClose: () => void;
  onToggleStack: (toolId: string) => void;
  onNotify?: (toast: {
    title: string;
    detail?: string;
    icon?: 'check' | 'layers' | 'terminal' | 'reset' | 'error';
  }) => void;
}

const COPY_COMMAND_COOLDOWN_MS = 1000;

export function ToolDrawer({
  tool,
  phases,
  missions,
  inStack,
  onClose,
  onToggleStack,
  onNotify,
}: ToolDrawerProps) {
  const [copiedCmd, setCopiedCmd] = React.useState(false);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);
  const lastCopyRef = React.useRef(0);
  const copyLockRef = React.useRef(false);

  React.useEffect(() => {
    setCopiedCmd(false);
    lastCopyRef.current = 0;
    copyLockRef.current = false;
  }, [tool?.id]);

  React.useEffect(() => {
    if (!tool) return;
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [tool, onClose]);

  React.useEffect(() => {
    if (!copiedCmd) return;
    const timer = window.setTimeout(() => setCopiedCmd(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedCmd]);

  if (!tool) return null;

  const phase = getPhaseMeta(tool.phase, phases);
  const groupedLinks = getGroupedToolLinks(tool);
  const missionLabels = tool.missions
    .map((id) => missions.find((m) => m.id === id)?.label)
    .filter((label): label is string => Boolean(label));

  const handleCopyCommand = async () => {
    if (!tool.installCmd || copiedCmd || copyLockRef.current) return;
    const now = Date.now();
    if (now - lastCopyRef.current < COPY_COMMAND_COOLDOWN_MS) return;
    lastCopyRef.current = now;
    copyLockRef.current = true;
    try {
      const ok = await copyToClipboard(tool.installCmd);
      if (ok) {
        setCopiedCmd(true);
        onNotify?.({
          title: 'Comando copiado',
          detail: tool.installCmd,
          icon: 'terminal',
        });
      } else {
        onNotify?.({
          title: 'Não foi possível copiar',
          detail: 'Copie o comando manualmente.',
          icon: 'error',
        });
      }
    } finally {
      copyLockRef.current = false;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rig-drawer-title"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-black/50 dark:bg-black/68 backdrop-blur-[2px] animate-rig-fade"
      />

      {/* Drawer panel */}
      <div className="relative z-10 flex h-full w-full max-w-[460px] flex-col border-l border-[var(--border)] bg-[var(--surface-elevated)] shadow-[var(--shadow-elevated)] animate-rig-drawer">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                {phase.label}
              </span>
              {tool.isCoreKit && (
                <span className="inline-flex items-center rounded-full bg-[var(--badge-bg)] px-2 py-0.5 text-[10px] font-medium leading-none text-[var(--badge-text)]">
                  Kit principal
                </span>
              )}
            </div>
            <h2
              id="rig-drawer-title"
              className="mt-2 text-[20px] font-semibold tracking-tight text-[var(--text-hero)]"
            >
              {tool.name}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar painel"
            className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-transparent text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)] cursor-pointer"
          >
            <AnimatedXIcon className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto subtle-scroll px-6 py-5 space-y-6">
          {/* Description */}
          <section aria-label="Descrição">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Resumo
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
              {tool.fullDesc}
            </p>
          </section>

          {/* Install command */}
          {tool.installCmd && (
            <section aria-label="Comando de instalação">
              <div className="flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
                <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Instalação rápida
                </h3>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)] p-2 pl-3">
                <code className="min-w-0 overflow-x-auto no-scrollbar whitespace-nowrap font-mono text-[12px] text-[var(--text)]">
                  {tool.installCmd}
                </code>
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)] cursor-pointer"
                >
                  {copiedCmd ? (
                    <>
                      <AnimatedCheckIcon className="h-3 w-3" strokeWidth={2} />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <AnimatedCopyIcon className="h-3 w-3" strokeWidth={1.75} />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            </section>
          )}

          {/* Grouped Links */}
          <section aria-label="Links relacionados">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Links ({groupedLinks.length})
            </h3>
            <ul className="mt-2 flex flex-col gap-1.5">
              {groupedLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[13px] font-semibold text-[var(--text)]">
                          {link.label}
                        </span>
                        <span className="shrink-0 rounded-full bg-[var(--badge-bg)] px-2 py-0.5 text-[10px] font-medium leading-none text-[var(--badge-text)]">
                          {link.badge}
                        </span>
                      </div>
                      <span className="mt-0.5 block truncate font-mono text-[11px] text-[var(--text-muted)]">
                        {getDomainLabel(link.url)}
                      </span>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-hero)]"
                      strokeWidth={1.75}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* Missions & Tags */}
          <section
            aria-label="Classificação"
            className="grid grid-cols-1 gap-4 pt-3 border-t border-[var(--border-subtle)]"
          >
            {missionLabels.length > 0 && (
              <div>
                <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Missões
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {missionLabels.map((label) => (
                    <span
                      key={label}
                      className="inline-flex items-center rounded-full border border-[var(--pill-inactive-border)] bg-[var(--pill-inactive-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Tags
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tool.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-[5px] border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Footer actions */}
        <div className="flex items-center gap-2 border-t border-[var(--border)] bg-[var(--surface-elevated)] px-6 py-4">
          <button
            type="button"
            onClick={() => onToggleStack(tool.id)}
            aria-pressed={inStack}
            className={[
              'flex-1 inline-flex items-center justify-center gap-2 rounded-[8px] px-4 py-2.5 text-[13px] font-medium transition-colors cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]',
              inStack
                ? 'border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)]'
                : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)]',
            ].join(' ')}
          >
            {inStack ? (
              <>
                <AnimatedCheckIcon className="h-4 w-4" strokeWidth={2} />
                <span>Remover da stack</span>
              </>
            ) : (
              <>
                <AnimatedPlusIcon className="h-4 w-4" strokeWidth={2} />
                <span>Adicionar à stack</span>
              </>
            )}
          </button>

          <a
            href={tool.primaryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-4 py-2.5 text-[13px] font-medium text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]"
          >
            <span>Abrir site oficial</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </a>
        </div>
      </div>
    </div>
  );
}
