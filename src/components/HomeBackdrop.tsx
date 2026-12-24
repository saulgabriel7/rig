import React from 'react';
import { useReducedMotion } from 'motion/react';
import type { ThemeMode } from '@/lib/hub';

interface HomeBackdropProps {
  theme: ThemeMode;
}

const PIXEL_DARK_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='3' height='3' shape-rendering='crispEdges'%3E%3Crect width='1' height='1' fill='%23dbeafe'/%3E%3C/svg%3E\")";

const PIXEL_LIGHT_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='3' height='3' shape-rendering='crispEdges'%3E%3Crect width='1' height='1' fill='%231e3a8a'/%3E%3C/svg%3E\")";

export function HomeBackdrop({ theme }: HomeBackdropProps) {
  const prefersReduced = useReducedMotion();
  const blobWrap1Ref = React.useRef<HTMLDivElement>(null);
  const blobWrap2Ref = React.useRef<HTMLDivElement>(null);
  const blobWrap3Ref = React.useRef<HTMLDivElement>(null);

  const isDark = theme === 'dark';

  // Silky lerp parallax on desktop; calm organic CSS drift on mobile
  React.useEffect(() => {
    if (prefersReduced) return;

    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mq.matches) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const animate = () => {
      curX += (targetX - curX) * 0.035;
      curY += (targetY - curY) * 0.035;

      if (blobWrap1Ref.current) {
        blobWrap1Ref.current.style.transform = `translate3d(${curX * 32}px, ${curY * 22}px, 0)`;
      }
      if (blobWrap2Ref.current) {
        blobWrap2Ref.current.style.transform = `translate3d(${curX * -26}px, ${curY * 18}px, 0)`;
      }
      if (blobWrap3Ref.current) {
        blobWrap3Ref.current.style.transform = `translate3d(${curX * 20}px, ${curY * -24}px, 0)`;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden isolate"
      style={{ background: isDark ? '#020409' : 'var(--bg)' }}
    >
      {/* Smooth multi-stop blue + cool white gradients (no parent blur filter = zero posterization) */}
      <div className="absolute -inset-[12%] pointer-events-none">
        {/* Layer 1: Deep Sapphire Blue */}
        <div ref={blobWrap1Ref} className="absolute inset-0 will-change-transform">
          <div
            className="rig-blob-sage absolute rounded-full will-change-transform"
            style={{
              width: '72vmax',
              height: '58vmax',
              left: '-10%',
              top: '2%',
              mixBlendMode: isDark ? 'screen' : 'multiply',
              background: isDark
                ? 'radial-gradient(ellipse at 50% 50%, rgba(37, 99, 235, 0.28) 0%, rgba(37, 99, 235, 0.16) 24%, rgba(29, 78, 216, 0.07) 46%, rgba(29, 78, 216, 0.02) 62%, transparent 74%)'
                : 'radial-gradient(ellipse at 50% 50%, rgba(37, 99, 235, 0.16) 0%, rgba(59, 130, 246, 0.09) 26%, rgba(96, 165, 250, 0.035) 50%, transparent 74%)',
            }}
          />
        </div>

        {/* Layer 2: Soft Ice / Sky Blue */}
        <div ref={blobWrap2Ref} className="absolute inset-0 will-change-transform">
          <div
            className="rig-blob-amber absolute rounded-full will-change-transform"
            style={{
              width: '66vmax',
              height: '54vmax',
              right: '-8%',
              bottom: '-6%',
              mixBlendMode: isDark ? 'screen' : 'multiply',
              background: isDark
                ? 'radial-gradient(ellipse at 50% 50%, rgba(96, 165, 250, 0.22) 0%, rgba(59, 130, 246, 0.12) 26%, rgba(37, 99, 235, 0.045) 48%, rgba(37, 99, 235, 0.012) 64%, transparent 75%)'
                : 'radial-gradient(ellipse at 50% 50%, rgba(56, 189, 248, 0.18) 0%, rgba(96, 165, 250, 0.09) 28%, rgba(147, 197, 253, 0.03) 52%, transparent 75%)',
            }}
          />
        </div>

        {/* Layer 3: Cool White Luminous Mist */}
        <div ref={blobWrap3Ref} className="absolute inset-0 will-change-transform">
          <div
            className="rig-blob-oxblood absolute rounded-full will-change-transform"
            style={{
              width: '56vmax',
              height: '44vmax',
              left: '22%',
              top: '18%',
              mixBlendMode: isDark ? 'screen' : 'normal',
              background: isDark
                ? 'radial-gradient(ellipse at 50% 50%, rgba(241, 245, 249, 0.14) 0%, rgba(226, 232, 240, 0.07) 26%, rgba(191, 219, 254, 0.025) 48%, transparent 70%)'
                : 'radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.45) 30%, rgba(255, 255, 255, 0.12) 54%, transparent 74%)',
            }}
          />
        </div>
      </div>

      {/* Deep Obsidian-Midnight / Cool Porcelain Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 74% 62% at 50% 48%, rgba(2, 4, 9, 0.08) 0%, rgba(2, 4, 9, 0.86) 100%), linear-gradient(180deg, rgba(2, 4, 9, 0.64) 0%, rgba(2, 4, 9, 0.06) 46%, rgba(2, 4, 9, 0.78) 100%)'
            : 'radial-gradient(ellipse 76% 64% at 50% 48%, rgba(244, 247, 251, 0.08) 0%, rgba(244, 247, 251, 0.82) 100%), linear-gradient(180deg, rgba(244, 247, 251, 0.52) 0%, rgba(244, 247, 251, 0.04) 46%, rgba(244, 247, 251, 0.68) 100%)',
        }}
      />

      {/* Crisp 1px square micro-pixel texture */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: isDark ? 0.045 : 0.04,
          backgroundImage: isDark ? PIXEL_DARK_URI : PIXEL_LIGHT_URI,
          backgroundRepeat: 'repeat',
          backgroundSize: '3px 3px',
        }}
      />
    </div>
  );
}
