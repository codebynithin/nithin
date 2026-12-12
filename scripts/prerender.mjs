/**
 * Build-time prerendering for GitHub Pages.
 *
 * Writes dist/<route>/index.html for every public route, dist/404.html for unknown URLs,
 * plus sitemap.xml, robots.txt and /.well-known/security.txt. Adds a Content-Security-Policy
 * <meta> whose script-src pins the inline theme script by SHA-256 hash.
 *
 * GitHub Pages cannot send custom response headers, so the CSP is delivered as a <meta> tag.
 * Browsers ignore frame-ancestors, report-uri/report-to and sandbox in a meta CSP; those need
 * a header-capable host or CDN (see "Security headers" in README.md).
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const SITE_URL = 'https://codebynithin.com';

const template = readFileSync(path.join(dist, 'index.html'), 'utf8');
const server = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href);

/** @param {string} html */
function inlineScriptHashes(html) {
  const hashes = [];
  for (const match of html.matchAll(
    /<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    const body = match[1] ?? '';
    if (body.trim() === '') continue;
    hashes.push(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
  return hashes;
}

/** @param {string} html */
function cspFor(html) {
  const directives = [
    "default-src 'self'",
    `script-src 'self' ${inlineScriptHashes(html).join(' ')} https://www.googletagmanager.com`,
    // No inline event handlers (onclick=…) anywhere; React attaches listeners in JS.
    "script-src-attr 'none'",
    // Inline style attributes are used for layout values (e.g. timeline bars) and motion.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://www.googletagmanager.com https://*.google-analytics.com",
    "font-src 'self'",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
    "manifest-src 'self'",
    // Nothing on the site embeds frames, workers, plugins or audio/video.
    "frame-src 'none'",
    "child-src 'none'",
    "worker-src 'none'",
    "media-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
    'upgrade-insecure-requests',
  ];
  return `<meta http-equiv="Content-Security-Policy" content="${directives.join('; ')}" />`;
}

/**
 * @param {string} route
 * @param {{ html: string; head: string }} rendered
 */
function page(route, { html, head }) {
  const withContent = template
    .replace('<!--app-head-->', head)
    .replace('<!--app-route-->', route)
    .replace('<!--app-html-->', html);
  return withContent.replace('<!--app-csp-->', cspFor(withContent));
}

/** @param {string} route */
function outFile(route) {
  return route === '/' ? path.join(dist, 'index.html') : path.join(dist, route, 'index.html');
}

/** @type {{ path: string; lastmod?: string }[]} */
const routes = server.getStaticRoutes();
const written = [];
for (const { path: route } of routes) {
  const rendered = server.render(route);
  if (rendered.noindex) throw new Error(`Public route ${route} rendered a not-found page.`);
  const file = outFile(route);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, page(route, rendered));
  written.push(route);
}

// GitHub Pages serves 404.html for any unknown path (with a 404 status).
writeFileSync(path.join(dist, '404.html'), page('/404/', server.render('/404/')));

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    ({ path: route, lastmod }) =>
      `  <url><loc>${SITE_URL}${route}</loc><lastmod>${lastmod ?? today}</lastmod></url>`,
  )
  .join('\n')}
</urlset>
`;
writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);
writeFileSync(
  path.join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
);
// RFC 9116 security contact. Expires is required; regenerating it on every deploy keeps it valid.
const securityTxtExpires = new Date();
securityTxtExpires.setUTCFullYear(securityTxtExpires.getUTCFullYear() + 1);
mkdirSync(path.join(dist, '.well-known'), { recursive: true });
writeFileSync(
  path.join(dist, '.well-known', 'security.txt'),
  `Contact: mailto:${server.securityContactEmail}\nExpires: ${securityTxtExpires.toISOString()}\nPreferred-Languages: en\nCanonical: ${SITE_URL}/.well-known/security.txt\n`,
);
// .nojekyll also makes GitHub Pages publish dot-folders such as .well-known.
writeFileSync(path.join(dist, '.nojekyll'), '');

console.log(`Prerendered ${written.length} routes + 404.html:\n  ${written.join('\n  ')}`);
