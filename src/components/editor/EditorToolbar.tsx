import React from 'react';
import {
  Check,
  Code2,
  Download,
  RotateCcw,
  Save,
  Upload,
} from 'lucide-react';
import type { EditorTab } from './types';

interface EditorToolbarProps {
  subTab: EditorTab;
  toolsCount: number;
  phasesCount: number;
  missionsCount: number;
  isDirty: boolean;
  copiedTs: boolean;
  onChangeTab: (tab: EditorTab) => void;
  onExportJson: () => void;
  onImportJson: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onCopyToolsTs: () => void;
  onResetCatalog: () => void;
  onDiscardDraft: () => void;
  onCommitDraft: () => void;
}

export function EditorToolbar({
  subTab,
  toolsCount,
  phasesCount,
  missionsCount,
  isDirty,
  copiedTs,
  onChangeTab,
  onExportJson,
  onImportJson,
  onCopyToolsTs,
  onResetCatalog,
  onDiscardDraft,
  onCommitDraft,
}: EditorToolbarProps) {
  const [confirmReset, setConfirmReset] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div className="shrink-0 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 sm:px-5 py-3">
      {/* Sub-tabs */}
      <div
        role="tablist"
        aria-label="Seções do editor"
        className="inline-flex items-center gap-1 self-start rounded-[8px] border border-[var(--border)] bg-[var(--bg)] p-0.5"
      >
        {(
          [
            { id: 'tools', label: 'Ferramentas', count: toolsCount },
            { id: 'phases', label: 'Fases', count: phasesCount },
            { id: 'missions', label: 'Missões', count: missionsCount },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(tab.id)}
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
          onChange={onImportJson}
          className="hidden"
          aria-label="Selecionar arquivo JSON para importar"
        />

        <button
          type="button"
          onClick={onExportJson}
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
          onClick={onCopyToolsTs}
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
            onClick={onDiscardDraft}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-transparent px-2.5 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
          >
            <span>Descartar</span>
          </button>
        )}

        <button
          type="button"
          disabled={!isDirty}
          onClick={onCommitDraft}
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
  );
}
