import React from 'react';
import { flushSync } from 'react-dom';
import { STORAGE_KEYS, type ThemeMode } from '@/lib/hub';

export function useTheme(prefersReducedMotion: boolean | null) {
  const [theme, setTheme] = React.useState<ThemeMode>('dark');

  React.useEffect(() => {
    try {
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'dark' : 'light');
    } catch {
      // Ignore DOM access errors
    }
  }, []);

  const toggleTheme = React.useCallback(
    (event?: React.MouseEvent<HTMLButtonElement>) => {
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';

      const applyTheme = () => {
        document.documentElement.classList.toggle('dark', next === 'dark');
        try {
          localStorage.setItem(STORAGE_KEYS.theme, next);
        } catch {
          // Ignore storage write errors
        }
        setTheme(next);
      };

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
        applyTheme();
        return;
      }

      const rect = event?.currentTarget?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 36;
      const y = rect ? rect.top + rect.height / 2 : 28;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      const transition = doc.startViewTransition(() => {
        flushSync(applyTheme);
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 900,
              easing: 'cubic-bezier(0.19, 1, 0.22, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => {
          // Fallback silently if transition is interrupted
        });
    },
    [theme, prefersReducedMotion],
  );

  return { theme, toggleTheme };
}
