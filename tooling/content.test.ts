import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ContentValidationError } from '../src/content/schema';
import { loadArticles, loadProjects } from './content';

let root: string;

function write(collection: string, name: string, frontmatter: string, body = 'Body text.') {
  const dir = path.join(root, 'content', collection);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, name), `---\n${frontmatter}\n---\n\n${body}\n`);
}

const project = (slug: string, extra = '') =>
  `title: Project ${slug}\nslug: ${slug}\nsummary: A summary long enough to be valid.\ncategory: Website\n${extra}`;

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'content-'));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('loadProjects', () => {
  it('returns featured projects first, then by order', () => {
    write('projects', 'b.mdx', project('b', 'order: 1'));
    write('projects', 'a.mdx', project('a', 'order: 2\nfeatured: true'));
    expect(loadProjects({ rootDir: root, includeDrafts: false }).map((p) => p.slug)).toEqual([
      'a',
      'b',
    ]);
  });

  it('reports every problem at once', () => {
    write('projects', 'one.mdx', project('dupe'));
    write('projects', 'two.mdx', project('dupe'));
    write('projects', 'bad.mdx', 'title: Bad\nslug: Bad Slug');
    write(
      'projects',
      'img.mdx',
      project(
        'img',
        'image:\n  src: /images/missing.webp\n  alt: Missing image\n  width: 10\n  height: 10',
      ),
    );
    const error = (() => {
      try {
        loadProjects({ rootDir: root, includeDrafts: false });
      } catch (e) {
        return e;
      }
      return null;
    })();
    expect(error).toBeInstanceOf(ContentValidationError);
    const problems = (error as ContentValidationError).problems.join('\n');
    expect(problems).toContain('/content/projects/bad.mdx: "slug"');
    expect(problems).toContain('Duplicate slug "dupe"');
    expect(problems).toContain('file name must match the slug');
    expect(problems).toContain('image "/images/missing.webp" was not found');
  });

  it('rejects files without frontmatter', () => {
    mkdirSync(path.join(root, 'content/projects'), { recursive: true });
    writeFileSync(path.join(root, 'content/projects/x.mdx'), '# Just markdown');
    expect(() => loadProjects({ rootDir: root, includeDrafts: false })).toThrow(
      /missing YAML frontmatter/,
    );
  });
});

describe('loadArticles', () => {
  const article = (slug: string, date: string, extra = '') =>
    `title: Project ${slug}\nslug: ${slug}\nsummary: A summary long enough to be valid.\npublishedAt: ${date}\ncategory: Notes\n${extra}`;

  it('sorts newest first and hides drafts in production', () => {
    write('articles', 'old.mdx', article('old', '2025-01-01'));
    write('articles', 'new.mdx', article('new', '2026-01-01'));
    write('articles', 'draft.mdx', article('draft', '2026-06-01', 'draft: true'));
    expect(loadArticles({ rootDir: root, includeDrafts: false }).map((a) => a.slug)).toEqual([
      'new',
      'old',
    ]);
    expect(loadArticles({ rootDir: root, includeDrafts: true })).toHaveLength(3);
  });

  it('returns an empty list when the folder has no articles', () => {
    expect(loadArticles({ rootDir: root, includeDrafts: false })).toEqual([]);
  });
});

describe('repository content', () => {
  it('validates all committed projects and articles', () => {
    const repoRoot = path.resolve(import.meta.dirname, '..');
    const projects = loadProjects({ rootDir: repoRoot, includeDrafts: false });
    expect(projects.length).toBeGreaterThan(0);
    expect(() => loadArticles({ rootDir: repoRoot, includeDrafts: true })).not.toThrow();
  });
});
