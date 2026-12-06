/**
 * Content schemas shared by the build-time content plugin (Node) and the unit tests.
 * This module must stay free of browser- or Vite-specific imports.
 */
import { z } from 'zod';

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const slugSchema = z
  .string()
  .regex(SLUG_PATTERN, 'Slug must be lowercase kebab-case, for example "my-project".');

const isoDateSchema = z
  .string()
  .regex(ISO_DATE_PATTERN, 'Dates must use the YYYY-MM-DD format.')
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), 'Date is not valid.');

const imageSchema = z.object({
  src: z
    .string()
    .startsWith(
      '/images/',
      'Image paths must start with "/images/" (files live in public/images).',
    ),
  alt: z.string().min(3, 'Images need descriptive alt text.'),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

import { PROJECT_CATEGORIES } from './categories.ts';

export { PROJECT_CATEGORIES };

export const projectFrontmatterSchema = z
  .object({
    title: z.string().min(2),
    slug: slugSchema,
    summary: z.string().min(20, 'Summary should be at least 20 characters.').max(320),
    category: z.enum(PROJECT_CATEGORIES),
    featured: z.boolean().default(false),
    order: z.number().int().nonnegative().default(100),
    organization: z.string().min(2).optional(),
    period: z.string().min(4).optional(),
    url: z.url({ protocol: /^https$/ }).optional(),
    tags: z.array(z.string().min(1)).default([]),
    image: imageSchema.optional(),
    confirmationNote: z.string().min(5).optional(),
  })
  .strict();

export const articleFrontmatterSchema = z
  .object({
    title: z.string().min(2),
    slug: slugSchema,
    summary: z.string().min(20).max(320),
    publishedAt: isoDateSchema,
    updatedAt: isoDateSchema.optional(),
    category: z.string().min(2),
    tags: z.array(z.string().min(1)).default([]),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  })
  .strict()
  .refine((data) => !data.updatedAt || data.updatedAt >= data.publishedAt, {
    message: 'updatedAt must be on or after publishedAt.',
    path: ['updatedAt'],
  });

export type ProjectFrontmatter = z.infer<typeof projectFrontmatterSchema>;
export type ArticleFrontmatter = z.infer<typeof articleFrontmatterSchema>;

/** Metadata exposed to the app. `file` is the root-relative MDX path used to look up the body. */
export type ProjectMeta = ProjectFrontmatter & { file: string };
export type ArticleMeta = ArticleFrontmatter & { file: string; readingMinutes: number };

export class ContentValidationError extends Error {
  constructor(public readonly problems: string[]) {
    super(`Content validation failed:\n${problems.map((p) => `  • ${p}`).join('\n')}`);
    this.name = 'ContentValidationError';
  }
}

const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

/** Splits an MDX source into its raw YAML frontmatter and body. Returns null when absent. */
export function splitFrontmatter(source: string): { yaml: string; body: string } | null {
  const match = FRONTMATTER_PATTERN.exec(source);
  if (!match) return null;
  return { yaml: match[1] ?? '', body: source.slice(match[0].length) };
}

export function formatIssues(file: string, error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const field = issue.path.length > 0 ? issue.path.join('.') : '(frontmatter)';
    return `${file}: "${field}" ${issue.message}`;
  });
}

/** Estimated reading time at ~220 words per minute, minimum one minute. */
export function readingMinutes(body: string): number {
  const words = body
    .replace(/```[\s\S]*?```/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function findDuplicateSlugs(entries: { slug: string; file: string }[]): string[] {
  const seen = new Map<string, string>();
  const problems: string[] = [];
  for (const entry of entries) {
    const previous = seen.get(entry.slug);
    if (previous) {
      problems.push(`Duplicate slug "${entry.slug}" in ${previous} and ${entry.file}.`);
    } else {
      seen.set(entry.slug, entry.file);
    }
  }
  return problems;
}
