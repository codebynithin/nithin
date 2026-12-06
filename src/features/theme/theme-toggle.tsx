import { Monitor, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { nextPreference, type ThemePreference } from './theme';
import { useTheme } from './use-theme';

const labels: Record<ThemePreference, string> = {
  system: 'system',
  light: 'light',
  dark: 'dark',
};

const icons = { system: Monitor, light: Sun, dark: Moon } as const;

/** Cycles System (default) → Light → Dark. */
export function ThemeToggle() {
  const { preference, cycle } = useTheme();
  const Icon = icons[preference];
  const label = `Theme: ${labels[preference]}. Switch to ${labels[nextPreference(preference)]}`;

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={cycle}
      aria-label={label}
      title={label}
      data-theme-preference={preference}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}
