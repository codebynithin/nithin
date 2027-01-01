import { expect, test, waitForHydration } from './fixtures';

const pages = [
  { link: 'About', path: '/about/', heading: 'Building digital products people love' },
  { link: 'Experience', path: '/experience/', heading: 'Career journey' },
  { link: 'Expertise', path: '/expertise/', heading: 'Full-stack expertise, organised by layer' },
  { link: 'Projects', path: '/projects/', heading: 'Selected work' },
  { link: 'Articles', path: '/articles/', heading: 'Notes on architecture and delivery' },
  { link: 'Contact', path: '/contact/', heading: "Let's build something great together" },
];

test('home introduces Nithin V with calls to action', async ({ page }) => {
  await page.goto('/');
  await waitForHydration(page);
  await expect(page).toHaveTitle('Nithin V — Tech Lead / Solution Architect');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nithin V');
  await expect(page.getByText('Tech Lead / Solution Architect').first()).toBeVisible();
  await page.getByRole('link', { name: 'View projects' }).click();
  await expect(page).toHaveURL('/projects/');
});

test('primary navigation reaches every section with unique titles', async ({ page }) => {
  await page.goto('/');
  await waitForHydration(page);
  const nav = page.getByRole('navigation', { name: 'Primary' });
  const titles = new Set<string>();
  for (const target of pages) {
    await nav.getByRole('link', { name: target.link }).click();
    await expect(page).toHaveURL(target.path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(target.heading);
    await expect(nav.getByRole('link', { name: target.link })).toHaveAttribute(
      'aria-current',
      'page',
    );
    titles.add(await page.title());
  }
  expect(titles.size).toBe(pages.length);
});

test('back and forward navigation restore pages', async ({ page }) => {
  await page.goto('/');
  await waitForHydration(page);
  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'About' })
    .click();
  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'Projects' })
    .click();
  await page.goBack();
  await expect(page).toHaveURL('/about/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Building digital products people love',
  );
  await page.goForward();
  await expect(page).toHaveURL('/projects/');
});

test('project listing and detail pages', async ({ page }) => {
  await page.goto('/projects/');
  await waitForHydration(page);
  await page.getByRole('button', { name: 'Websites' }).click();
  await expect(page.getByRole('heading', { name: '4medica Portal' })).toHaveCount(0);
  await page.getByRole('button', { name: 'All' }).click();
  await page.getByRole('link', { name: '4medica Portal' }).click();
  await expect(page).toHaveURL('/projects/4medica-portal/');
  await expect(page).toHaveTitle('4medica Portal | Nithin V');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://codebynithin.com/projects/4medica-portal/',
  );
  await page.getByRole('link', { name: /Next Dubai Trade/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dubai Trade');
});

test('quick links palette opens with the keyboard shortcut', async ({ page }) => {
  await page.goto('/');
  await waitForHydration(page);
  await page.keyboard.press('ControlOrMeta+k');
  const input = page.getByRole('combobox', { name: 'Search quick links' });
  await expect(input).toBeFocused();
  await input.fill('expertise');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/expertise/');
});
