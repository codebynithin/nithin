import { readFileSync } from 'node:fs';
import path from 'node:path';

/** WCAG 2.x relative luminance contrast ratio. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r = 0, g = 0, bl = 0] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const css = readFileSync(path.resolve(import.meta.dirname, '../src/styles/globals.css'), 'utf8');

function tokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [m[1], m[2]]),
  ) as Record<string, string>;
}

const themes = { light: tokens(':root'), dark: tokens(':root.dark') };

const surfaces = ['background', 'surface', 'surface-elevated'];
const textTokens = ['foreground', 'muted-foreground', 'link', 'success', 'warning', 'error'];

describe.each(Object.entries(themes))('%s theme contrast (WCAG 2.2 AA)', (_name, t) => {
  it('uses the expected palette tokens', () => {
    expect(Object.keys(t)).toEqual(expect.arrayContaining([...surfaces, ...textTokens]));
  });

  it.each(textTokens.flatMap((text) => surfaces.map((bg) => [text, bg])))(
    'text %s on %s ≥ 4.5:1',
    (text, bg) => {
      expect(contrast(t[text] ?? '', t[bg] ?? '')).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(surfaces)('focus ring and strong borders on %s ≥ 3:1', (bg) => {
    expect(contrast(t['focus-ring'] ?? '', t[bg] ?? '')).toBeGreaterThanOrEqual(3);
    expect(contrast(t['border-strong'] ?? '', t[bg] ?? '')).toBeGreaterThanOrEqual(3);
  });

  it('primary and accent buttons have readable labels', () => {
    expect(contrast(t['primary-foreground'] ?? '', t.primary ?? '')).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t['accent-foreground'] ?? '', t.accent ?? '')).toBeGreaterThanOrEqual(4.5);
  });
});

it('dark theme uses the specified brand palette', () => {
  expect(themes.dark).toMatchObject({
    background: '#0b1120',
    surface: '#111c32',
    primary: '#2563eb',
    accent: '#38bdf8',
    foreground: '#f8fafc',
  });
});
