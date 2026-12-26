import React from 'react';
import { ExternalLink } from 'lucide-react';
import type { EditableTool } from '@/lib/hub';
import { startToolDrag } from '@/lib/drag';
import { CoreKitBadge } from './ui/CoreKitBadge';
import { CliCopyButton } from './ui/CliCopyButton';
import { StackToggleButton } from './ui/StackToggleButton';
import type { StatusToastItem } from './StatusFeedback';

interface ToolCardProps {
  tool: EditableTool;
  inStack: boolean;
  onOpen: (tool: EditableTool) => void;
  onToggleStack: (toolId: string) => void;
  onDragStateChange?: (draggingId: string | null) => void;
  onNotify?: (toast: Omit<StatusToastItem, 'id'>) => void;
}

export function ToolCard({
  tool,
  inStack,
  onOpen,
  onToggleStack,
  onDragStateChange,
  onNotify,
}: ToolCardProps) {
  const [isDragging, setIsDragging] = React.useState(false);

  const handleDragStart = (event: React.DragEvent<HTMLElement>) => {
    setIsDragging(true);
    startToolDrag(event, tool.id, onDragStateChange);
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
        {tool.isCoreKit && <CoreKitBadge />}
      </div>

      <p className="text-[12px] leading-relaxed text-[var(--text-muted)] line-clamp-1">
        {tool.shortDesc}
      </p>

      <div className="mt-0.5 flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
        <div className="flex items-center gap-1 min-w-0">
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

          {tool.installCmd && (
            <CliCopyButton command={tool.installCmd} onNotify={onNotify} />
          )}
        </div>

        <StackToggleButton
          inStack={inStack}
          onToggle={() => onToggleStack(tool.id)}
        />
      </div>
    </article>
  );
}
