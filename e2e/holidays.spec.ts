import AxeBuilder from '@axe-core/playwright';
import { expect, test, waitForHydration } from './fixtures';

const offButton = { name: 'Turn off holiday effects' };

test('shows the effect in season without breaking accessibility or layout @mobile', async ({
  page,
}) => {
  for (const [date, greeting] of [
    ['2026-12-24T12:00:00', 'Merry Christmas'],
    ['2027-01-01T12:00:00', 'Happy New Year 2027'],
  ] as const) {
    await page.clock.setFixedTime(new Date(date));
    await page.goto('/');
    await waitForHydration(page);
    await expect(page.getByText(greeting, { exact: true })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  }
});

test('stays off after the visitor turns it off', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-24T12:00:00'));
  await page.goto('/');
  await page.getByRole('button', offButton).click();
  await expect(page.getByRole('button', offButton)).toBeHidden();
  await expect(page.locator('#main-content')).toBeFocused();
  await page.reload();
  await waitForHydration(page);
  await expect(page.getByRole('button', offButton)).toBeHidden();
});

test('downloads nothing extra out of season', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.clock.setFixedTime(new Date('2027-01-03T12:00:00'));
  await page.goto('/', { waitUntil: 'networkidle' });
  await waitForHydration(page);
  await expect(page.getByRole('button', offButton)).toBeHidden();
  expect(requests.filter((url) => url.includes('holiday-scene'))).toEqual([]);
});
