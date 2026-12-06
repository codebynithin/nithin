/**
 * Generates WebP variants of the portfolio images into public/images/optimized/.
 * Originals are kept untouched as <picture> fallbacks. Run with `npm run images`
 * after adding images to public/images/portfolio/ and commit the output.
 */
import { mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const sourceDir = path.join(root, 'public/images/portfolio');
const outDir = path.join(root, 'public/images/optimized');
mkdirSync(outDir, { recursive: true });

const pattern = /^(.+)-(\d{3})\.(png|jpe?g|gif)$/i;
const results = [];

for (const file of readdirSync(sourceDir).sort()) {
  const match = pattern.exec(file);
  if (!match) continue;
  const [, base = '', size = '0', ext = ''] = match;
  const variant = Number(size) >= 600 ? 'card' : 'thumb';
  const input = path.join(sourceDir, file);
  const output = path.join(outDir, `${base.toLowerCase()}-${variant}.webp`);
  const animated = ext.toLowerCase() === 'gif';
  const info = await sharp(input, { animated }).webp({ quality: 78, effort: 5 }).toFile(output);
  results.push(
    `${path.relative(root, output)} ${info.width}x${info.height} ${Math.round(info.size / 1024)}KB`,
  );
}

const cert = await sharp(path.join(root, 'public/images/certificate-of-recognition.png'))
  .resize({ width: 1200 })
  .webp({ quality: 80 })
  .toFile(path.join(outDir, 'certificate-of-recognition-1200.webp'));
results.push(
  `certificate-of-recognition-1200.webp ${cert.width}x${cert.height} ${Math.round(cert.size / 1024)}KB`,
);

console.log(results.join('\n'));
