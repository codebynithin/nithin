import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  applyTheme,
  nextPreference,
  persistPreference,
  readStoredPreference,
  resolveTheme,
  type ThemePreference,
} from './theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): ThemePreference {
  return readStoredPreference(window.localStorage);
}

/** Prerendered HTML always shows the default; the client snapshot takes over after hydration. */
function getServerSnapshot(): ThemePreference {
  return 'system';
}

export function useTheme(): {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  cycle: () => void;
} {
  const preference = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setPreference = useCallback((next: ThemePreference) => {
    persistPreference(next, window.localStorage);
    applyTheme(resolveTheme(next, window.matchMedia(DARK_QUERY).matches));
    listeners.forEach((listener) => listener());
  }, []);

  const cycle = useCallback(() => setPreference(nextPreference(getSnapshot())), [setPreference]);

  // In system mode, follow live changes to the operating-system colour scheme.
  useEffect(() => {
    if (preference !== 'system') return;
    const media = window.matchMedia(DARK_QUERY);
    const onChange = () => applyTheme(resolveTheme('system', media.matches));
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [preference]);

  return { preference, setPreference, cycle };
}
