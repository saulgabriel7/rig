interface RigMarkProps {
  className?: string;
  size?: number;
  variant?: 'default' | 'small';
}

export function RigMark({
  className = '',
  size = 18,
  variant = 'small',
}: RigMarkProps) {
  if (variant === 'default') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 256 256"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <rect x="41" y="44" width="174" height="36" rx="5" fill="currentColor" />
        <rect x="41" y="98" width="46" height="114" rx="5" fill="currentColor" />
        <rect x="105" y="98" width="46" height="80" rx="5" fill="currentColor" />
        <rect x="169" y="98" width="46" height="46" rx="5" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="31" y="34" width="194" height="42" rx="4" fill="currentColor" />
      <rect x="31" y="98" width="50" height="124" rx="4" fill="currentColor" />
      <rect x="103" y="98" width="50" height="90" rx="4" fill="currentColor" />
      <rect x="175" y="98" width="50" height="56" rx="4" fill="currentColor" />
    </svg>
  );
}
