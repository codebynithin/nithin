/**
 * Build-time content loading and validation for the local MDX collections.
 * Runs in Node (Vite config / tests); never shipped to the browser.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import {
  ContentValidationError,
  articleFrontmatterSchema,
  findDuplicateSlugs,
  formatIssues,
  projectFrontmatterSchema,
  readingMinutes,
  splitFrontmatter,
  type ArticleMeta,
  type ProjectMeta,
} from '../src/content/schema.ts';

export interface LoadOptions {
  rootDir: string;
  /** Include `draft: true` articles (dev server only). */
  includeDrafts: boolean;
}

interface RawEntry {
  file: string;
  data: unknown;
  body: string;
}

function readCollection(
  rootDir: string,
  collection: 'projects' | 'articles',
): {
  entries: RawEntry[];
  problems: string[];
} {
  const dir = path.join(rootDir, 'content', collection);
  const problems: string[] = [];
  const entries: RawEntry[] = [];
  if (!existsSync(dir)) return { entries, problems };

  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith('.mdx')) continue;
    const file = `/content/${collection}/${name}`;
    const parts = splitFrontmatter(readFileSync(path.join(dir, name), 'utf8'));
    if (!parts) {
      problems.push(
        `${file}: missing YAML frontmatter block (--- ... ---) at the top of the file.`,
      );
      continue;
    }
    let data: unknown;
    try {
      data = parseYaml(parts.yaml);
    } catch (error) {
      problems.push(`${file}: invalid YAML frontmatter — ${(error as Error).message}`);
      continue;
    }
    entries.push({ file, data, body: parts.body });
  }
  return { entries, problems };
}

function checkFileNameMatchesSlug(file: string, slug: string): string | null {
  const base = path.basename(file, '.mdx');
  return base === slug ? null : `${file}: file name must match the slug ("${slug}.mdx").`;
}

export function loadProjects({ rootDir }: LoadOptions): ProjectMeta[] {
  const { entries, problems } = readCollection(rootDir, 'projects');
  const projects: ProjectMeta[] = [];

  for (const entry of entries) {
    const result = projectFrontmatterSchema.safeParse(entry.data);
    if (!result.success) {
      problems.push(...formatIssues(entry.file, result.error));
      continue;
    }
    const nameProblem = checkFileNameMatchesSlug(entry.file, result.data.slug);
    if (nameProblem) problems.push(nameProblem);
    const image = result.data.image;
    if (image && !existsSync(path.join(rootDir, 'public', image.src))) {
      problems.push(`${entry.file}: image "${image.src}" was not found in public/.`);
    }
    projects.push({ ...result.data, file: entry.file });
  }

  problems.push(...findDuplicateSlugs(projects));
  if (problems.length > 0) throw new ContentValidationError(problems);

  return projects.sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      a.order - b.order ||
      a.title.localeCompare(b.title),
  );
}

export function loadArticles({ rootDir, includeDrafts }: LoadOptions): ArticleMeta[] {
  const { entries, problems } = readCollection(rootDir, 'articles');
  const articles: ArticleMeta[] = [];

  for (const entry of entries) {
    const result = articleFrontmatterSchema.safeParse(entry.data);
    if (!result.success) {
      problems.push(...formatIssues(entry.file, result.error));
      continue;
    }
    const nameProblem = checkFileNameMatchesSlug(entry.file, result.data.slug);
    if (nameProblem) problems.push(nameProblem);
    articles.push({ ...result.data, file: entry.file, readingMinutes: readingMinutes(entry.body) });
  }

  problems.push(...findDuplicateSlugs(articles));
  if (problems.length > 0) throw new ContentValidationError(problems);

  return articles
    .filter((article) => includeDrafts || !article.draft)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title));
}
