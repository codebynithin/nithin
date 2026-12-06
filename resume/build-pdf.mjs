// Renders resume.html to Nithin_V_Resume.pdf with Playwright's Chromium.
// Usage (from the repo root): node resume/build-pdf.mjs [--png]
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { copyFile } from 'node:fs/promises';

const here = dirname(fileURLToPath(import.meta.url));
const source = pathToFileURL(join(here, 'resume.html')).href;
const output = join(here, 'Nithin_V_Resume.pdf');
// The site's "Resume (PDF)" button serves this copy (see src/content/profile.ts).
const siteCopy = join(here, '..', 'public', 'downloads', 'resume-nithin-v.pdf');

const browser = await chromium.launch(
  process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
);
const page = await browser.newPage();
await page.goto(source, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);

// Fail loudly if any page's content overflows its A4 sheet.
await page.emulateMedia({ media: 'print' });
const overflow = await page.evaluate(() =>
  [...document.querySelectorAll('.page')].flatMap((sheet, i) =>
    [...sheet.querySelectorAll('.sidebar, .main')]
      .filter((col) => col.scrollHeight > col.clientHeight + 1)
      .map(
        (col) => `page ${i + 1} ${col.className}: ${col.scrollHeight - col.clientHeight}px over`,
      ),
  ),
);
if (overflow.length) {
  console.error('Content overflows its page:\n  ' + overflow.join('\n  '));
  process.exitCode = 1;
}

await page.pdf({
  path: output,
  format: 'A4',
  printBackground: true,
  preferCSSPageSize: true,
  margin: { top: 0, right: 0, bottom: 0, left: 0 },
  tagged: true,
  outline: true,
});
await browser.close();
await copyFile(output, siteCopy);
console.log(`Wrote ${output}\nCopied to ${siteCopy}`);
