import { useCallback, useSyncExternalStore } from 'react';
import { applyTheme, persistTheme, type Theme } from './theme';

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

/** The server cannot know the visitor's theme; the client snapshot takes over after hydration. */
function getServerSnapshot(): Theme {
  return 'dark';
}

export function useTheme(): { theme: Theme; setTheme: (theme: Theme) => void; toggle: () => void } {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTheme = useCallback((next: Theme) => {
    applyTheme(next);
    persistTheme(next, window.localStorage);
    listeners.forEach((listener) => listener());
  }, []);

  const toggle = useCallback(
    () => setTheme(getSnapshot() === 'dark' ? 'light' : 'dark'),
    [setTheme],
  );

  return { theme, setTheme, toggle };
}
