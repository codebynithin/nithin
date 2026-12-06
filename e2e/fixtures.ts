import { test as base, expect, type Page } from '@playwright/test';

/** Blocks third-party analytics so tests are deterministic and offline-safe. */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => route.abort());
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error' && !/Failed to load resource/.test(message.text())) {
        errors.push(message.text());
      }
    });
    await use(page);
    expect(errors, 'unexpected console/page errors (e.g. hydration mismatches)').toEqual([]);
  },
});

export { expect };

/** Waits until React has hydrated the prerendered page (set in RootLayout). */
export async function waitForHydration(page: Page) {
  await page.locator('html[data-hydrated="true"]').waitFor({ state: 'attached' });
}
