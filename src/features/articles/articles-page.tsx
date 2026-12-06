import { useState } from 'react';
import { Link } from 'react-router';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Seo } from '@/components/seo/seo';
import { Badge } from '@/components/ui/badge';
import { getArticles } from '@/content';
import { profile } from '@/content/profile';
import { cn } from '@/lib/cn';
import { paths } from '@/lib/paths';
import { formatDate } from './format-date';

export function ArticlesPage() {
  const articles = getArticles();
  const categories = [...new Set(articles.map((article) => article.category))].sort();
  const [category, setCategory] = useState<string | null>(null);
  const visible = category ? articles.filter((article) => article.category === category) : articles;

  return (
    <>
      <Seo
        title="Articles"
        description={`Articles by ${profile.name} on UI architecture, full-stack development, and technical leadership.`}
        path={paths.articles}
      />
      <PageHeader
        index="05"
        eyebrow="Articles"
        title="Notes on architecture and delivery"
        intro={
          <p>Writing on UI architecture, full-stack development, and leading engineering teams.</p>
        }
      />

      <Container className="py-12">
        {articles.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border-strong p-10 text-center">
            <p className="text-lg font-medium">No articles published yet.</p>
            <p className="mt-2 text-muted-foreground">
              New writing will appear here. In the meantime, see{' '}
              <Link to={paths.projects} className="link-inline">
                selected projects
              </Link>
              .
            </p>
          </div>
        ) : (
          <>
            {categories.length > 1 ? (
              <div
                role="group"
                aria-label="Filter articles by category"
                className="flex flex-wrap gap-2"
              >
                {[null, ...categories].map((option) => (
                  <button
                    key={option ?? 'all'}
                    type="button"
                    aria-pressed={category === option}
                    onClick={() => setCategory(option)}
                    className={cn(
                      'rounded-md border px-3 py-1.5 text-sm',
                      category === option
                        ? 'border-transparent bg-foreground text-background'
                        : 'border-border-strong text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {option ?? 'All'}
                  </button>
                ))}
              </div>
            ) : null}
            <ul className="mt-8 border-b border-border">
              {visible.map((article) => (
                <li
                  key={article.slug}
                  className="group relative grid gap-2 border-t border-border py-7 sm:grid-cols-[11rem_1fr] sm:gap-8"
                >
                  <p className="font-mono text-sm text-muted-foreground">
                    <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                  </p>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-semibold tracking-tight">
                        <Link
                          to={paths.article(article.slug)}
                          className="after:absolute after:inset-0 after:content-[''] group-hover:text-link"
                        >
                          {article.title}
                        </Link>
                      </h2>
                      {article.featured ? <Badge variant="accent">Featured</Badge> : null}
                    </div>
                    <p className="mt-2 max-w-2xl text-muted-foreground">{article.summary}</p>
                    <p className="mt-3 font-mono text-xs text-muted-foreground">
                      {article.category} · {article.readingMinutes} min read
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Container>
    </>
  );
}
