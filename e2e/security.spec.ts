import { expect, test, waitForHydration } from './fixtures';

/** Every prerendered page type, so each one's inline-script hash is exercised. */
const pages = [
  '/',
  '/about/',
  '/projects/',
  '/projects/4health/',
  '/articles/',
  '/articles/mongodb-node-driver-8-createindex/',
  '/articles/nodejs-json-parse-cve-2026-143945/',
  '/articles/typescript-7-1-type-check-ai-agent-edits/',
  '/contact/',
];

test('every page ships a strict meta CSP and referrer policy', async ({ page }) => {
  for (const path of [...pages, '/does-not-exist/']) {
    await page.goto(path);
    const csp = await page
      .locator('meta[http-equiv="Content-Security-Policy"]')
      .getAttribute('content');
    expect(csp, `${path} CSP`).toBeTruthy();
    for (const directive of [
      "default-src 'self'",
      "script-src-attr 'none'",
      "object-src 'none'",
      "frame-src 'none'",
      "base-uri 'self'",
      "form-action 'none'",
      'upgrade-insecure-requests',
    ]) {
      expect(csp, `${path} CSP`).toContain(directive);
    }
    expect(csp, `${path} script-src must not allow inline scripts`).not.toMatch(
      /script-src[^;]*'unsafe-(inline|eval)'/,
    );
    await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
      'content',
      'strict-origin-when-cross-origin',
    );
  }
});

test('pages, MDX content and the theme script run without CSP violations', async ({ page }) => {
  const violations: string[] = [];
  await page.exposeFunction('reportCspViolation', (v: string) => violations.push(v));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      (window as unknown as { reportCspViolation: (v: string) => void }).reportCspViolation(
        `${event.violatedDirective} blocked ${event.blockedURI || 'inline'}`,
      );
    });
  });
  for (const path of pages) {
    await page.goto(path);
    await waitForHydration(page);
  }
  // The theme toggle and the lazily loaded mobile menu / quick-links chunks must still work.
  await page.getByRole('button', { name: /theme/i }).first().click();
  expect(violations).toEqual([]);
});

test('security.txt is published with a contact and a future expiry', async ({ request }) => {
  const response = await request.get('/.well-known/security.txt');
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain('Contact: mailto:mails2nithin@gmail.com');
  const expires = /^Expires: (.+)$/m.exec(body)?.[1];
  expect(new Date(expires ?? '').getTime()).toBeGreaterThan(Date.now());
});
