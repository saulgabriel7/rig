interface CoreKitBadgeProps {
  className?: string;
}

export function CoreKitBadge({ className = '' }: CoreKitBadgeProps) {
  return (
    <span
      className={[
        'shrink-0 inline-flex items-center rounded-full bg-[var(--badge-bg)] px-2 py-0.5 text-[10px] font-medium leading-none tracking-[0.01em] text-[var(--badge-text)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      Kit principal
    </span>
  );
}
