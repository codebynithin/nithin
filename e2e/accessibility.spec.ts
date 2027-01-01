import AxeBuilder from '@axe-core/playwright';
import { expect, test, waitForHydration } from './fixtures';

const paths = [
  '/',
  '/about/',
  '/experience/',
  '/expertise/',
  '/projects/',
  '/projects/4medica-portal/',
  '/articles/',
  '/articles/mongodb-node-driver-8-createindex/',
  '/articles/nodejs-json-parse-cve-2026-143945/',
  '/articles/typescript-7-1-type-check-ai-agent-edits/',
  '/contact/',
  '/projects/missing/',
];

for (const theme of ['light', 'dark'] as const) {
  test(`axe finds no WCAG 2.2 AA violations (${theme} theme)`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    for (const path of paths) {
      await page.goto(path);
      await waitForHydration(page);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => `${path}: ${v.id} (${v.nodes.length}) ${v.help}`),
      ).toEqual([]);
    }
  });
}

test('keyboard users get a skip link and visible focus', async ({ page }) => {
  await page.goto('/about/');
  await waitForHydration(page);
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();

  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return el ? getComputedStyle(el).outlineStyle : 'none';
  });
  expect(outline).not.toBe('none');
});

test('focus moves to main content after client-side navigation', async ({ page }) => {
  await page.goto('/');
  await waitForHydration(page);
  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'Contact' })
    .click();
  await expect(page.locator('#main-content')).toBeFocused();
});

test('respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await waitForHydration(page);
  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'About' })
    .click();
  // Script-driven (Web Animations API) page transitions must be skipped; CSS hover
  // transitions are already shortened to ~0ms by the reduced-motion stylesheet.
  const scripted = await page.evaluate(
    () => document.getAnimations().filter((a) => a.constructor.name === 'Animation').length,
  );
  expect(scripted).toBe(0);
});
