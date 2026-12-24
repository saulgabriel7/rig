import React from 'react';
import { ExternalLink } from 'lucide-react';
import { AnimatedCheckIcon, AnimatedPlusIcon } from './icons/AnimatedIcons';
import type { EditableTool } from '@/lib/hub';
import { DRAG_TOOL_MIME } from '@/lib/hub';

interface ToolCardProps {
  tool: EditableTool;
  inStack: boolean;
  onOpen: (tool: EditableTool) => void;
  onToggleStack: (toolId: string) => void;
  onDragStateChange?: (draggingId: string | null) => void;
}

export function ToolCard({
  tool,
  inStack,
  onOpen,
  onToggleStack,
  onDragStateChange,
}: ToolCardProps) {
  const [isDragging, setIsDragging] = React.useState(false);

  const handleDragStart = (event: React.DragEvent<HTMLElement>) => {
    event.dataTransfer.setData(DRAG_TOOL_MIME, tool.id);
    event.dataTransfer.setData('text/plain', tool.id);
    event.dataTransfer.effectAllowed = 'copy';
    setIsDragging(true);
    onDragStateChange?.(tool.id);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    onDragStateChange?.(null);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpen(tool);
    }
  };

  return (
    <article
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => onOpen(tool)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Ver detalhes de ${tool.name}`}
      className={[
        'group relative flex flex-col gap-2 rounded-[12px] border px-3.5 py-3 text-left transition-all duration-150 cursor-pointer select-none',
        'bg-[var(--surface)] border-[var(--border)] shadow-[var(--shadow-card)]',
        'hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)]',
        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]',
        isDragging ? 'opacity-45 scale-[0.985]' : 'opacity-100',
        inStack ? 'ring-1 ring-inset ring-[var(--border-strong)]' : '',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[13px] font-semibold leading-snug text-[var(--text)] truncate">
          {tool.name}
        </h3>
        {tool.isCoreKit && (
          <span className="shrink-0 inline-flex items-center rounded-full bg-[var(--badge-bg)] px-2 py-0.5 text-[10px] font-medium leading-none tracking-[0.01em] text-[var(--badge-text)]">
            Kit principal
          </span>
        )}
      </div>

      <p className="text-[12px] leading-relaxed text-[var(--text-muted)] line-clamp-1">
        {tool.shortDesc}
      </p>

      <div className="mt-0.5 flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
        <a
          href={tool.primaryUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          aria-label={`Abrir ${tool.name} em nova aba`}
          className="inline-flex items-center gap-1 rounded-[8px] px-1.5 py-1 -ml-1.5 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]"
        >
          <span>Abrir</span>
          <ExternalLink className="h-3 w-3 opacity-80" strokeWidth={1.75} />
        </a>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleStack(tool.id);
          }}
          onKeyDown={(e) => e.stopPropagation()}
          aria-pressed={inStack}
          className={[
            'inline-flex items-center gap-1 rounded-[8px] border px-2.5 py-1 text-[11px] font-medium leading-none transition-all duration-150 active:scale-[0.97] cursor-pointer',
            'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]',
            inStack
              ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]'
              : 'border-[var(--border)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)]',
          ].join(' ')}
        >
          <span className="relative inline-flex h-3 w-3 items-center justify-center">
            {inStack ? (
              <AnimatedCheckIcon key="check" className="h-3 w-3" strokeWidth={2} />
            ) : (
              <AnimatedPlusIcon key="plus" className="h-3 w-3" strokeWidth={2} />
            )}
          </span>
          <span>{inStack ? 'Na stack' : 'Stack'}</span>
        </button>
      </div>
    </article>
  );
}
