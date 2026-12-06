/**
 * Minimal static server that mimics GitHub Pages behaviour for local verification:
 *  - /route        → 301 to /route/ when /route/index.html exists
 *  - /route/       → /route/index.html
 *  - unknown paths → 404.html with HTTP 404
 *  - gzip for text assets (GitHub Pages compresses these too)
 * Usage: node scripts/static-server.mjs [port]   (env BASE_PATH, default "/")
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { createGzip } from 'node:zlib';

const root = path.resolve(import.meta.dirname, '../dist');
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);
const base = process.env.BASE_PATH ?? '/';

/** @type {Record<string, string>} */
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

/**
 * @param {import('node:http').ServerResponse} res
 * @param {number} status
 * @param {string} file
 */
function send(res, status, file) {
  const type = types[path.extname(file)] ?? 'application/octet-stream';
  const compressible = /^(text\/|application\/(json|xml|manifest))|svg/.test(type);
  const acceptsGzip = /\bgzip\b/.test(String(res.req.headers['accept-encoding'] ?? ''));
  if (compressible && acceptsGzip) {
    res.writeHead(status, {
      'Content-Type': type,
      'Content-Encoding': 'gzip',
      Vary: 'Accept-Encoding',
    });
    createReadStream(file).pipe(createGzip()).pipe(res);
    return;
  }
  res.writeHead(status, { 'Content-Type': type });
  createReadStream(file).pipe(res);
}

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let pathname = decodeURIComponent(url.pathname);
  if (!pathname.startsWith(base)) return send(res, 404, path.join(root, '404.html'));
  pathname = `/${pathname.slice(base.length)}`;

  const target = path.normalize(path.join(root, pathname));
  if (!target.startsWith(root)) return send(res, 404, path.join(root, '404.html'));

  if (existsSync(target) && statSync(target).isFile()) return send(res, 200, target);
  if (existsSync(path.join(target, 'index.html'))) {
    if (!url.pathname.endsWith('/')) {
      res.writeHead(301, { Location: `${url.pathname}/${url.search}` });
      return res.end();
    }
    return send(res, 200, path.join(target, 'index.html'));
  }
  return send(res, 404, path.join(root, '404.html'));
}).listen(port, () => {
  console.log(`Serving dist/ like GitHub Pages at http://localhost:${port}${base}`);
});
