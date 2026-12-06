import { site } from '@/lib/site';
import { normalizePath } from '@/lib/paths';

export type JsonLd = Record<string, unknown>;

export interface HeadData {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article' | 'profile';
  noindex?: boolean;
  image?: string;
  publishedTime?: string;
  modifiedTime?: string;
  jsonLd?: JsonLd[];
}

export function fullTitle(title: string): string {
  return title === site.title ? title : `${title} | ${site.name}`;
}

export function canonicalUrl(path: string): string {
  return `${site.url}${normalizePath(path)}`;
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Serialises JSON-LD safely for embedding inside a <script> element. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}

/** Renders the per-route <head> tags written into each prerendered HTML file. */
export function renderHeadTags(head: HeadData): string {
  const title = fullTitle(head.title);
  const url = canonicalUrl(head.path);
  const image = `${site.url}${head.image ?? site.ogImage}`;
  const tags = [
    `<title>${escapeAttr(title)}</title>`,
    `<meta name="description" content="${escapeAttr(head.description)}" />`,
    `<link rel="canonical" href="${escapeAttr(url)}" />`,
    head.noindex
      ? '<meta name="robots" content="noindex, follow" />'
      : '<meta name="robots" content="index, follow" />',
    `<meta property="og:type" content="${head.type ?? 'website'}" />`,
    `<meta property="og:site_name" content="${escapeAttr(`${site.name} — Portfolio`)}" />`,
    `<meta property="og:locale" content="${site.locale}" />`,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(head.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(url)}" />`,
    `<meta property="og:image" content="${escapeAttr(image)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${escapeAttr(`${site.name} — Tech Lead / Solution Architect`)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(head.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(image)}" />`,
  ];
  if (head.publishedTime) {
    tags.push(
      `<meta property="article:published_time" content="${escapeAttr(head.publishedTime)}" />`,
    );
  }
  if (head.modifiedTime) {
    tags.push(
      `<meta property="article:modified_time" content="${escapeAttr(head.modifiedTime)}" />`,
    );
  }
  for (const data of head.jsonLd ?? []) {
    tags.push(`<script type="application/ld+json">${serializeJsonLd(data)}</script>`);
  }
  return tags.join('\n    ');
}
