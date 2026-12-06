import { screen } from '@testing-library/react';
import { renderWithRouter } from '@/test/render';
import { ArticleDetailPage } from './article-detail-page';
import { ArticlesPage } from './articles-page';
import { formatDate } from './format-date';

describe('articles', () => {
  it('shows an honest empty state when nothing is published', () => {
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
