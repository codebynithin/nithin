import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  persistTheme,
  readStoredTheme,
  resolveInitialTheme,
  themeInitScript,
} from './theme';
import { ThemeToggle } from './theme-toggle';

describe('theme logic', () => {
  it('prefers a saved choice over the OS preference', () => {
    expect(resolveInitialTheme('light', true)).toBe('light');
    expect(resolveInitialTheme(null, true)).toBe('dark');
    expect(resolveInitialTheme(null, false)).toBe('light');
  });

  it('ignores invalid or unreadable stored values', () => {
    expect(readStoredTheme({ getItem: () => 'purple' })).toBeNull();
    expect(
      readStoredTheme({
        getItem: () => {
          throw new Error('blocked');
        },
      }),
    ).toBeNull();
  });

  it('survives storage failures when persisting', () => {
    expect(() =>
      persistTheme('dark', {
        setItem: () => {
          throw new Error('quota');
        },
      }),
    ).not.toThrow();
  });

  it('applies the class and color-scheme to the root element', () => {
    applyTheme('dark');
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    applyTheme('light');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('runs the inline init script against stored preference', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    // The init script is a static, repository-authored string injected into <head> at build
    // time. Executing it here through a script element mirrors how the browser runs it.
    const script = document.createElement('script');
    script.textContent = themeInitScript;
    document.head.append(script);
    expect(document.documentElement).toHaveClass('dark');
    script.remove();
  });
});

describe('<ThemeToggle>', () => {
  it('toggles the theme, persists it, and updates its accessible name', async () => {
    const user = userEvent.setup();
    applyTheme('light');
    render(<ThemeToggle />);

    const button = screen.getByRole('button', { name: 'Switch to dark theme' });
    await user.click(button);
    expect(document.documentElement).toHaveClass('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();

    await user.click(button);
    expect(document.documentElement).not.toHaveClass('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });
});
