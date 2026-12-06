import {
  articleFrontmatterSchema,
  findDuplicateSlugs,
  formatIssues,
  projectFrontmatterSchema,
  readingMinutes,
  splitFrontmatter,
} from './schema';

const validProject = {
  title: 'Example',
  slug: 'example-project',
  summary: 'A sufficiently long summary for validation.',
  category: 'Platform',
};

describe('projectFrontmatterSchema', () => {
  it('accepts valid frontmatter and applies defaults', () => {
    const result = projectFrontmatterSchema.parse(validProject);
    expect(result).toMatchObject({ featured: false, order: 100, tags: [] });
  });

  it.each(['Example', 'has space', 'trailing-', 'double--dash', 'ümlaut'])(
    'rejects invalid slug %s',
    (slug) => {
      expect(projectFrontmatterSchema.safeParse({ ...validProject, slug }).success).toBe(false);
    },
  );

  it('rejects unknown keys so typos are caught', () => {
    expect(projectFrontmatterSchema.safeParse({ ...validProject, feature: true }).success).toBe(
      false,
    );
  });

  it('rejects non-https project URLs', () => {
    const result = projectFrontmatterSchema.safeParse({ ...validProject, url: 'http://x.com' });
    expect(result.success).toBe(false);
  });

  it('requires image dimensions and alt text', () => {
    const result = projectFrontmatterSchema.safeParse({
      ...validProject,
      image: { src: '/images/a.webp', alt: '' },
    });
    expect(result.success).toBe(false);
  });

  it('produces actionable messages with file and field', () => {
    const result = projectFrontmatterSchema.safeParse({ ...validProject, category: 'App' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const [message] = formatIssues('/content/projects/x.mdx', result.error);
      expect(message).toMatch(/^\/content\/projects\/x\.mdx: "category"/);
    }
  });
});

describe('articleFrontmatterSchema', () => {
  const article = {
    title: 'Hello',
    slug: 'hello',
    summary: 'A summary that is long enough to pass.',
    publishedAt: '2026-01-15',
    category: 'Architecture',
  };

  it('accepts a valid article', () => {
    expect(articleFrontmatterSchema.parse(article)).toMatchObject({ draft: false, tags: [] });
  });

  it.each(['2026-1-5', '15/01/2026', '2026-02-30x'])('rejects bad date %s', (publishedAt) => {
    expect(articleFrontmatterSchema.safeParse({ ...article, publishedAt }).success).toBe(false);
  });

  it('rejects updatedAt before publishedAt', () => {
    const result = articleFrontmatterSchema.safeParse({ ...article, updatedAt: '2025-12-31' });
    expect(result.success).toBe(false);
  });
});

describe('helpers', () => {
  it('splits frontmatter from body', () => {
    expect(splitFrontmatter('---\ntitle: A\n---\n\nBody')).toEqual({
      yaml: 'title: A',
      body: '\nBody',
    });
    expect(splitFrontmatter('No frontmatter')).toBeNull();
  });

  it('detects duplicate slugs with both file names', () => {
    const problems = findDuplicateSlugs([
      { slug: 'a', file: 'one.mdx' },
      { slug: 'b', file: 'two.mdx' },
      { slug: 'a', file: 'three.mdx' },
    ]);
    expect(problems).toEqual(['Duplicate slug "a" in one.mdx and three.mdx.']);
  });

  it('estimates reading time ignoring code fences', () => {
    const words = Array.from({ length: 440 }, () => 'word').join(' ');
    expect(readingMinutes(words)).toBe(2);
    expect(readingMinutes('```\n' + words + '\n```')).toBe(1);
  });
});
