/* global document */
/**
 * Renders public/og-image.png (1200×630) for Open Graph / Twitter cards using Playwright.
 * Run with `npm run og-image` after changing the name or positioning, and commit the PNG.
 */
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const root = path.resolve(import.meta.dirname, '..');
/** @param {string} file */
const dataUrl = (file) =>
  `data:font/woff2;base64,${readFileSync(path.join(root, 'node_modules', file)).toString('base64')}`;
const font = dataUrl(
  '@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2',
);
const mono = dataUrl('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2');

const html = `<!doctype html><html><head><style>
@font-face{font-family:Plex;src:url(${font}) format('woff2');font-weight:100 700}
@font-face{font-family:PlexMono;src:url(${mono}) format('woff2')}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0B1120;color:#F8FAFC;font-family:Plex;padding:80px;display:flex;flex-direction:column;justify-content:space-between;
background-image:linear-gradient(to right,rgba(248,250,252,.05) 1px,transparent 1px),linear-gradient(to bottom,rgba(248,250,252,.05) 1px,transparent 1px);background-size:48px 48px}
.eyebrow{font-family:PlexMono;font-size:24px;letter-spacing:.08em;text-transform:uppercase;color:#38BDF8}
h1{font-size:120px;font-weight:600;letter-spacing:-.035em;line-height:1;margin-top:28px}
p{font-size:34px;color:#93A4C3;margin-top:28px;max-width:900px;line-height:1.35}
.foot{display:flex;justify-content:space-between;font-family:PlexMono;font-size:24px;color:#93A4C3;border-top:1px solid #1F2E4D;padding-top:28px}
.mark{display:inline-grid;place-items:center;width:56px;height:56px;border:2px solid #64789F;border-radius:4px;color:#F8FAFC}
</style></head><body>
<div><div class="eyebrow">Tech Lead / Solution Architect</div><h1>Nithin V</h1>
<p>UI Team Lead · 13+ years building web and mobile products with Angular, React, and Node.js</p></div>
<div class="foot"><span>codebynithin.com</span><span>Ernakulam, Kerala, India</span></div>
</body></html>`;

// PW_CHROMIUM_PATH lets environments with a preinstalled Chromium skip `playwright install`.
const executablePath = process.env.PW_CHROMIUM_PATH;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(root, 'public/og-image.png') });
await browser.close();
console.log('Wrote public/og-image.png');
