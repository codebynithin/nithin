import { expect, test, waitForHydration } from './fixtures';

test.describe('GitHub Pages routing', () => {
  for (const path of ['/about/', '/projects/dubai-trade/', '/articles/', '/contact/']) {
    test(`direct load and refresh of ${path}`, async ({ page }) => {
      const response = await page.goto(path);
      await waitForHydration(page);
      expect(response?.status()).toBe(200);
      const heading = await page.getByRole('heading', { level: 1 }).textContent();
      await page.reload();
      await waitForHydration(page);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading ?? '');
    });
  }

  test('slash-less URLs redirect to the canonical trailing-slash form', async ({ page }) => {
    await page.goto('/projects/4health');
    await waitForHydration(page);
    await expect(page).toHaveURL('/projects/4health/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('4Health');
  });

  test('prerendered HTML contains content and metadata without JavaScript', async ({ request }) => {
    const html = await (await request.get('/experience/')).text();
    expect(html).toContain('Geojit BNP Paribas Financial Services Ltd.');
    expect(html).toContain('<link rel="canonical" href="https://codebynithin.com/experience/" />');
  });

  test('invalid project slug shows a not-found page with 404 status', async ({ page }) => {
    const response = await page.goto('/projects/not-a-project/');
    await waitForHydration(page);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Project not found');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
    await page.getByRole('link', { name: 'All projects' }).click();
    await expect(page).toHaveURL('/projects/');
  });

  test('invalid article slug shows a not-found page', async ({ page }) => {
    await page.goto('/articles/missing-article/');
    await waitForHydration(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Article not found');
  });

  test('unknown routes show the site 404 page', async ({ page }) => {
    const response = await page.goto('/this/does/not/exist');
    await waitForHydration(page);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  });

  test('sitemap and robots are published', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('<loc>https://codebynithin.com/projects/4medica-portal/</loc>');
    expect(sitemap).not.toContain('404');
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Sitemap: https://codebynithin.com/sitemap.xml');
  });
});
