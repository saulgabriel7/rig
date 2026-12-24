import React from 'react';
import { motion } from 'motion/react';

export interface AnimatedIconProps {
  className?: string;
  strokeWidth?: number;
  hovered?: boolean;
}

const SPRING_CRISP = { type: 'spring' as const, stiffness: 420, damping: 24 };

/**
 * Tracks hover on the nearest interactive parent (button, a, form) so icons
 * animate smoothly whenever the user hovers anywhere on the control.
 */
function useParentHover(
  ref: React.RefObject<SVGSVGElement | null>,
  controlled?: boolean,
): boolean {
  const [parentHover, setParentHover] = React.useState(false);

  React.useEffect(() => {
    if (controlled !== undefined) return;
    const node = ref.current;
    if (!node) return;

    const target =
      node.closest('button, a, form, [role="button"]') ?? node.parentElement;
    if (!target) return;

    const onEnter = () => setParentHover(true);
    const onLeave = () => setParentHover(false);

    target.addEventListener('pointerenter', onEnter);
    target.addEventListener('pointerleave', onLeave);
    return () => {
      target.removeEventListener('pointerenter', onEnter);
      target.removeEventListener('pointerleave', onLeave);
    };
  }, [ref, controlled]);

  return controlled ?? parentHover;
}

export function AnimatedSearchIcon({
  className = 'h-4 w-4',
  strokeWidth = 1.75,
  hovered,
}: AnimatedIconProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const active = useParentHover(ref, hovered);

  return (
    <motion.svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={active ? { x: [0, 0.8, -0.4, 0], y: [0, -0.8, 0.2, 0] } : { x: 0, y: 0 }}
      transition={{ duration: 0.42, ease: 'easeInOut' }}
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </motion.svg>
  );
}

export function AnimatedLayersIcon({
  className = 'h-3.5 w-3.5',
  strokeWidth = 1.75,
  hovered,
}: AnimatedIconProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const active = useParentHover(ref, hovered);

  return (
    <motion.svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"
        animate={{ y: active ? -1.2 : 0 }}
        transition={SPRING_CRISP}
      />
      <motion.path
        d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"
        animate={{ y: active ? 1.2 : 0 }}
        transition={SPRING_CRISP}
      />
      <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
    </motion.svg>
  );
}

export function AnimatedSunIcon({
  className = 'h-4 w-4',
  strokeWidth = 1.75,
  hovered,
}: AnimatedIconProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const active = useParentHover(ref, hovered);

  return (
    <motion.svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={{ rotate: active ? 45 : 0 }}
      transition={SPRING_CRISP}
    >
      <circle cx="12" cy="12" r="4" />
      {[
        'M12 2v2',
        'M12 20v2',
        'm4.93 4.93 1.41 1.41',
        'm17.66 17.66 1.41 1.41',
        'M2 12h2',
        'M20 12h2',
        'm6.34 17.66-1.41 1.41',
        'm19.07 4.93-1.41 1.41',
      ].map((d, i) => (
        <motion.path
          key={d}
          d={d}
          animate={{ opacity: active ? [1, 0.45, 1] : 1 }}
          transition={{ duration: 0.35, delay: active ? i * 0.025 : 0 }}
        />
      ))}
    </motion.svg>
  );
}

export function AnimatedMoonIcon({
  className = 'h-4 w-4',
  strokeWidth = 1.75,
  hovered,
}: AnimatedIconProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const active = useParentHover(ref, hovered);

  return (
    <motion.svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={active ? { rotate: [0, -10, 6, 0] } : { rotate: 0 }}
      transition={{ duration: 0.48, ease: 'easeInOut' }}
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </motion.svg>
  );
}

export function AnimatedCopyIcon({
  className = 'h-3.5 w-3.5',
  strokeWidth = 1.75,
  hovered,
}: AnimatedIconProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const active = useParentHover(ref, hovered);

  return (
    <motion.svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.rect
        width="14"
        height="14"
        x="8"
        y="8"
        rx="2"
        ry="2"
        animate={{ x: active ? -1.4 : 0, y: active ? -1.4 : 0 }}
        transition={SPRING_CRISP}
      />
      <motion.path
        d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
        animate={{ x: active ? 1 : 0, y: active ? 1 : 0 }}
        transition={SPRING_CRISP}
      />
    </motion.svg>
  );
}

export function AnimatedCheckIcon({
  className = 'h-3.5 w-3.5',
  strokeWidth = 2,
}: AnimatedIconProps) {
  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        d="M20 6 9 17l-5-5"
        initial={{ pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.svg>
  );
}

export function AnimatedPlusIcon({
  className = 'h-3 w-3',
  strokeWidth = 2,
  hovered,
}: AnimatedIconProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const active = useParentHover(ref, hovered);

  return (
    <motion.svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={{ rotate: active ? 90 : 0 }}
      transition={SPRING_CRISP}
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </motion.svg>
  );
}

export function AnimatedXIcon({
  className = 'h-3 w-3',
  strokeWidth = 1.75,
  hovered,
}: AnimatedIconProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const active = useParentHover(ref, hovered);

  return (
    <motion.svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={{ rotate: active ? 90 : 0 }}
      transition={SPRING_CRISP}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </motion.svg>
  );
}

export function AnimatedColumns3Icon({
  className = 'h-3.5 w-3.5',
  strokeWidth = 1.75,
  hovered,
}: AnimatedIconProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const active = useParentHover(ref, hovered);

  return (
    <motion.svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <motion.path
        d="M9 3v18"
        animate={{ y: active ? [0, -1, 0] : 0 }}
        transition={{ duration: 0.28 }}
      />
      <motion.path
        d="M15 3v18"
        animate={{ y: active ? [0, 1, 0] : 0 }}
        transition={{ duration: 0.28, delay: active ? 0.05 : 0 }}
      />
    </motion.svg>
  );
}

export function AnimatedListIcon({
  className = 'h-3.5 w-3.5',
  strokeWidth = 1.75,
  hovered,
}: AnimatedIconProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const active = useParentHover(ref, hovered);

  return (
    <motion.svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 12h.01" />
      <path d="M3 18h.01" />
      <path d="M3 6h.01" />
      <motion.path
        d="M8 6h13"
        animate={{ x: active ? [0, 1.2, 0] : 0 }}
        transition={{ duration: 0.25 }}
      />
      <motion.path
        d="M8 12h13"
        animate={{ x: active ? [0, 1.2, 0] : 0 }}
        transition={{ duration: 0.25, delay: active ? 0.05 : 0 }}
      />
      <motion.path
        d="M8 18h13"
        animate={{ x: active ? [0, 1.2, 0] : 0 }}
        transition={{ duration: 0.25, delay: active ? 0.1 : 0 }}
      />
    </motion.svg>
  );
}

export function AnimatedRotateCcwIcon({
  className = 'h-3 w-3',
  strokeWidth = 1.75,
  hovered,
}: AnimatedIconProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const active = useParentHover(ref, hovered);

  return (
    <motion.svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={{ rotate: active ? -45 : 0 }}
      transition={SPRING_CRISP}
    >
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </motion.svg>
  );
}
