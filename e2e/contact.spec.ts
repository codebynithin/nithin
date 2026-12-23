import { expect, test, waitForHydration } from './fixtures';

test('contact channels use the published details and safe link behaviour', async ({
  page,
  request,
}) => {
  await page.goto('/contact/');
  await waitForHydration(page);
  await expect(
    page.getByRole('main').getByRole('link', { name: /mails2nithin@gmail\.com/ }),
  ).toHaveAttribute('href', 'mailto:mails2nithin@gmail.com');
  await expect(
    page.getByRole('main').getByRole('link', { name: /\+91 94963 34758/ }),
  ).toHaveAttribute('href', 'tel:+919496334758');
  for (const [name, href] of [
    [/LinkedIn/, 'https://www.linkedin.com/in/codebynithin/'],
    [/GitHub/, 'https://github.com/codebynithin'],
  ] as const) {
    const link = page.getByRole('main').getByRole('link', { name });
    await expect(link).toHaveAttribute('href', href);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
  const resume = page.getByRole('main').getByRole('link', { name: /Resume/ });
  const href = await resume.getAttribute('href');
  expect(href).toBe('/downloads/resume-nithin-v.pdf');
  expect((await request.get(href ?? '')).status()).toBe(200);
});

test('every external link on key pages opens safely', async ({ page }) => {
  for (const path of ['/', '/contact/', '/projects/philips-store-for-business/']) {
    await page.goto(path);
    await waitForHydration(page);
    const links = page.locator('a[href^="http"]:not([href^="https://codebynithin.com"])');
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  }
});
