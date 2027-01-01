import { MDXProvider } from '@mdx-js/react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Container } from '@/components/layout/container';
import { mdxComponents } from '@/components/mdx/mdx-components';
import { Seo } from '@/components/seo/seo';
import { articleJsonLd } from '@/components/seo/structured-data';
import { Badge } from '@/components/ui/badge';
import { getArticle } from '@/content';
import { NotFound } from '@/features/not-found/not-found';
import { paths } from '@/lib/paths';
import { formatDate } from './format-date';

export function ArticleDetailPage() {
  const { slug } = useParams();
  const entry = getArticle(slug);

  if (!entry) {
    return (
      <NotFound
        title="Article not found"
        message={`There is no article at "${slug ?? ''}". It may have been renamed or unpublished.`}
        backTo={{ href: paths.articles, label: 'All articles' }}
        path={paths.article(slug ?? 'unknown')}
      />
    );
  }

  const { meta, Body } = entry;

  return (
    <>
      <Seo
        title={meta.title}
        description={meta.summary}
        path={paths.article(meta.slug)}
        type="article"
        publishedTime={meta.publishedAt}
        {...(meta.updatedAt ? { modifiedTime: meta.updatedAt } : {})}
        jsonLd={[articleJsonLd(meta)]}
      />
      <article aria-labelledby="article-title">
        <Container className="max-w-content py-14 sm:py-20">
          <nav aria-label="Breadcrumb">
            <Link
              to={paths.articles}
              className="eyebrow inline-flex items-center gap-2 hover:text-foreground"
            >
              <ArrowLeft aria-hidden="true" className="size-3.5" /> Articles
            </Link>
          </nav>
          <h1 id="article-title" className="mt-6 text-title font-semibold">
            {meta.title}
          </h1>
          <p className="mt-4 font-mono text-sm text-muted-foreground">
            <time dateTime={meta.publishedAt}>{formatDate(meta.publishedAt)}</time>
            {meta.updatedAt ? (
              <>
                {' '}
                · Updated <time dateTime={meta.updatedAt}>{formatDate(meta.updatedAt)}</time>
              </>
            ) : null}{' '}
            · {meta.readingMinutes} min read
          </p>
          <div className="prose-content mt-10">
            <MDXProvider components={mdxComponents}>
              <Body />
            </MDXProvider>
          </div>
          <footer className="mt-12 border-t border-border pt-6">
            <p className="eyebrow">{meta.category}</p>
            {meta.tags.length > 0 ? (
              <ul aria-label="Tags" className="mt-3 flex flex-wrap gap-2">
                {meta.tags.map((tag) => (
                  <li key={tag}>
                    <Badge variant="outline">#{tag}</Badge>
                  </li>
                ))}
              </ul>
            ) : null}
          </footer>
        </Container>
      </article>
    </>
  );
}
