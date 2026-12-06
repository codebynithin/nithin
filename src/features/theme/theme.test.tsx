import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  nextPreference,
  persistPreference,
  readStoredPreference,
  resolveTheme,
  themeInitScript,
} from './theme';
import { ThemeToggle } from './theme-toggle';

function mockSystemDark(dark: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: dark && query.includes('dark'),
        media: query,
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

describe('theme logic', () => {
  it('defaults to system mode and follows the OS preference', () => {
    expect(readStoredPreference({ getItem: () => null })).toBe('system');
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
  });

  it('treats invalid or unreadable stored values as system', () => {
    expect(readStoredPreference({ getItem: () => 'purple' })).toBe('system');
    expect(
      readStoredPreference({
        getItem: () => {
          throw new Error('blocked');
        },
      }),
    ).toBe('system');
  });

  it('cycles system → light → dark → system', () => {
    expect(nextPreference('system')).toBe('light');
    expect(nextPreference('light')).toBe('dark');
    expect(nextPreference('dark')).toBe('system');
  });

  it('stores explicit choices and clears the key for system', () => {
    persistPreference('dark', window.localStorage);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    persistPreference('system', window.localStorage);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('survives storage failures when persisting', () => {
    const failing = {
      setItem: () => {
        throw new Error('quota');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    expect(() => persistPreference('dark', failing)).not.toThrow();
    expect(() => persistPreference('system', failing)).not.toThrow();
  });

  it('applies the class and color-scheme to the root element', () => {
    applyTheme('dark');
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    applyTheme('light');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('inline init script reads the same storage key (behaviour is covered in e2e/theme.spec.ts)', () => {
    expect(themeInitScript).toContain(`localStorage.getItem('${THEME_STORAGE_KEY}')`);
    expect(themeInitScript).toContain('prefers-color-scheme: dark');
  });
});

describe('<ThemeToggle>', () => {
  it('starts in system mode and cycles through light, dark, and back to system', async () => {
    const user = userEvent.setup();
    mockSystemDark(true);
    render(<ThemeToggle />);

    const button = screen.getByRole('button', { name: 'Theme: system. Switch to light' });
    await user.click(button);
    expect(document.documentElement).not.toHaveClass('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Theme: light. Switch to dark' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Theme: dark. Switch to system' }));
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(document.documentElement).toHaveClass('dark'); // OS is dark
    expect(screen.getByRole('button', { name: 'Theme: system. Switch to light' })).toBeVisible();
  });
});
