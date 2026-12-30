import { screen } from '@testing-library/react';
import type * as Content from '@/content';
import { getArticles } from '@/content';
import { renderWithRouter } from '@/test/render';
import { ArticleDetailPage } from './article-detail-page';
import { ArticlesPage } from './articles-page';
import { formatDate } from './format-date';

vi.mock('@/content', async (importOriginal) => {
  const actual = await importOriginal<typeof Content>();
  return { ...actual, getArticles: vi.fn(actual.getArticles) };
});

describe('articles', () => {
  it('lists published articles with a link to each one', () => {
    renderWithRouter(<ArticlesPage />, { path: '/articles/' });
    const articles = getArticles();
    expect(articles.length).toBeGreaterThan(0);
    for (const article of articles) {
      expect(screen.getByRole('link', { name: article.title })).toHaveAttribute(
        'href',
        `/articles/${article.slug}/`,
      );
    }
  });

  it('shows an honest empty state when nothing is published', () => {
    vi.mocked(getArticles).mockReturnValueOnce([]);
    renderWithRouter(<ArticlesPage />, { path: '/articles/' });
    expect(screen.getByText('No articles published yet.')).toBeInTheDocument();
  });

  it('handles unknown article slugs', () => {
    renderWithRouter(<ArticleDetailPage />, {
      path: '/articles/nope/',
      pattern: '/articles/:slug/',
    });
    expect(
      screen.getByRole('heading', { level: 1, name: 'Article not found' }),
    ).toBeInTheDocument();
  });

  it('formats dates independent of the local time zone', () => {
    expect(formatDate('2026-01-01')).toBe('1 January 2026');
  });
});
