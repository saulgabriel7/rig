import { Check, Plus } from 'lucide-react';
import { AnimatedCheckIcon, AnimatedPlusIcon } from '../icons/AnimatedIcons';

interface StackToggleButtonProps {
  inStack: boolean;
  onToggle: () => void;
  variant?: 'default' | 'surface' | 'compact';
  className?: string;
}

export function StackToggleButton({
  inStack,
  onToggle,
  variant = 'default',
  className = '',
}: StackToggleButtonProps) {
  const isCompact = variant === 'compact';

  const sizeClass = isCompact
    ? 'shrink-0 px-2 py-1 text-[10px]'
    : 'px-2.5 py-1 text-[11px] transition-all duration-150 active:scale-[0.97]';

  const inactiveSurface =
    variant === 'default'
      ? 'border-[var(--border)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)]'
      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)]';

  const activeSurface =
    'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]';

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
      onKeyDown={(event) => event.stopPropagation()}
      aria-pressed={inStack}
      className={[
        'inline-flex items-center gap-1 rounded-[8px] border font-medium leading-none transition-colors cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)]',
        sizeClass,
        inStack ? activeSurface : inactiveSurface,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {isCompact ? (
        inStack ? (
          <Check className="h-2.5 w-2.5" strokeWidth={2.25} />
        ) : (
          <Plus className="h-2.5 w-2.5" strokeWidth={2.25} />
        )
      ) : (
        <span className="relative inline-flex h-3 w-3 items-center justify-center">
          {inStack ? (
            <AnimatedCheckIcon key="check" className="h-3 w-3" strokeWidth={2} />
          ) : (
            <AnimatedPlusIcon key="plus" className="h-3 w-3" strokeWidth={2} />
          )}
        </span>
      )}
      <span>{inStack ? 'Na stack' : 'Stack'}</span>
    </button>
  );
}
