import { expect, test, waitForHydration } from './fixtures';

test('follows the OS preference on first visit without a flash', async ({ browser }) => {
  for (const colorScheme of ['dark', 'light'] as const) {
    const context = await browser.newContext({ colorScheme });
    const page = await context.newPage();
    await page.route(/googletagmanager|google-analytics/, (route) => route.abort());
    page.on('pageerror', () => undefined);
    // Block the app bundle: the class must come from the inline head script alone.
    await page.route(/\/assets\/.*\.js$/, (route) => route.abort());
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(colorScheme === 'dark' ? /dark/ : /^(?!.*dark)/);
    await context.close();
  }
});

test('defaults to system mode, cycles light → dark → system, and persists', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await waitForHydration(page);
  const html = page.locator('html');
  await expect(html).toHaveClass(/dark/);
  await expect(page.getByRole('button', { name: 'Theme: system. Switch to light' })).toBeVisible();

  // System mode follows live OS changes.
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(html).not.toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(html).toHaveClass(/dark/);

  await page.getByRole('button', { name: 'Theme: system. Switch to light' }).click();
  await expect(html).not.toHaveClass(/dark/);
  await page.reload();
  await waitForHydration(page);
  await expect(html).not.toHaveClass(/dark/);

  await page.getByRole('button', { name: 'Theme: light. Switch to dark' }).click();
  await expect(html).toHaveClass(/dark/);
  await page.goto('/projects/');
  await waitForHydration(page);
  await expect(html).toHaveClass(/dark/);

  await page.getByRole('button', { name: 'Theme: dark. Switch to system' }).click();
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(html).not.toHaveClass(/dark/);
});
