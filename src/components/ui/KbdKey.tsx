import type React from 'react';

interface KbdKeyProps {
  children: React.ReactNode;
  className?: string;
}

export function KbdKey({ children, className = '' }: KbdKeyProps) {
  return (
    <kbd
      className={[
        'inline-flex items-center rounded-[5px] border border-[var(--keycap-border)] bg-[var(--keycap-bg)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--keycap-text)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </kbd>
  );
}
