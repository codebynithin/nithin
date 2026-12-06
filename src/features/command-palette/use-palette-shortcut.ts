import { useEffect } from 'react';

/** Keyboard shortcut: Ctrl/⌘ + Enter (kept from the previous site) or Ctrl/⌘ + K. */
export function isPaletteShortcut(
  event: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey'>,
): boolean {
  return (
    (event.metaKey || event.ctrlKey) && (event.key === 'Enter' || event.key.toLowerCase() === 'k')
  );
}

export function useCommandPaletteShortcut(onToggle: () => void) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isPaletteShortcut(event)) return;
      event.preventDefault();
      onToggle();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggle]);
}
