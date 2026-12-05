import { useEffect, useState, useSyncExternalStore } from 'react';
import { currentBrew, type Brew } from '../shared/brew.ts';

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** The site's theme: the milk/espresso switch's choice, else the system setting. */
export function useBrew(): Brew {
  return useSyncExternalStore(
    (onChange) => {
      const observer = new MutationObserver(onChange);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-brew'] });
      const dark = window.matchMedia('(prefers-color-scheme: dark)');
      dark.addEventListener('change', onChange);
      return () => {
        observer.disconnect();
        dark.removeEventListener('change', onChange);
      };
    },
    currentBrew,
    () => 'milk',
  );
}

export function useDebounced<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
