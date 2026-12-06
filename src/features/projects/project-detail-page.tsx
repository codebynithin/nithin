import { MDXProvider } from '@mdx-js/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Info } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Container } from '@/components/layout/container';
import { mdxComponents } from '@/components/mdx/mdx-components';
import { Seo } from '@/components/seo/seo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink } from '@/components/ui/external-link';
import { getAdjacentProjects, getProject } from '@/content';
import { NotFound } from '@/features/not-found/not-found';
import { paths } from '@/lib/paths';
import { ProjectImage } from './project-image';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const entry = getProject(slug);

  if (!entry) {
    return (
      <NotFound
        title="Project not found"
        message={`There is no project at "${slug ?? ''}". It may have been renamed.`}
        backTo={{ href: paths.projects, label: 'All projects' }}
        path={paths.project(slug ?? 'unknown')}
      />
    );
  }

  const { meta, Body } = entry;
  const { previous, next } = getAdjacentProjects(meta.slug);

  return (
    <>
      <Seo title={meta.title} description={meta.summary} path={paths.project(meta.slug)} />
      <article aria-labelledby="project-title">
        <header className="border-b border-border">
          <Container className="py-14 sm:py-20">
            <nav aria-label="Breadcrumb">
              <Link
                to={paths.projects}
                className="eyebrow inline-flex items-center gap-2 hover:text-foreground"
              >
                <ArrowLeft aria-hidden="true" className="size-3.5" /> Projects
              </Link>
            </nav>
            <h1 id="project-title" className="mt-6 max-w-3xl text-title font-semibold">
              {meta.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {meta.summary}
            </p>
            <dl className="mt-10 grid gap-6 text-sm sm:grid-cols-4">
              <div>
                <dt className="eyebrow">Type</dt>
                <dd className="mt-1">{meta.category}</dd>
              </div>
              {meta.organization ? (
                <div>
                  <dt className="eyebrow">Delivered at</dt>
                  <dd className="mt-1">{meta.organization}</dd>
                </div>
              ) : null}
              {meta.period ? (
                <div>
                  <dt className="eyebrow">Period</dt>
                  <dd className="mt-1">{meta.period}</dd>
                </div>
              ) : null}
              {meta.url ? (
                <div>
                  <dt className="eyebrow">Link</dt>
                  <dd className="mt-1">
                    <ExternalLink
                      href={meta.url}
                      className="link-inline inline-flex items-center gap-1"
                    >
                      {new URL(meta.url).hostname.replace(/^www\./, '')}
                      <ArrowUpRight aria-hidden="true" className="size-3.5" />
                    </ExternalLink>
                  </dd>
                </div>
              ) : null}
            </dl>
            {meta.tags.length > 0 ? (
              <ul aria-label="Tags" className="mt-8 flex flex-wrap gap-2">
                {meta.tags.map((tag) => (
                  <li key={tag}>
                    <Badge variant="outline">{tag}</Badge>
                  </li>
                ))}
              </ul>
            ) : null}
          </Container>
        </header>

        <Container className="grid gap-12 py-14 lg:grid-cols-[1fr_20rem]">
          <div className="prose-content max-w-prose">
            <MDXProvider components={mdxComponents}>
              <Body />
            </MDXProvider>
          </div>
          {meta.image ? (
            <aside aria-label="Project preview" className="lg:pt-2">
              <ProjectImage image={meta.image} priority />
            </aside>
          ) : null}
        </Container>
      </article>

      {meta.confirmationNote && import.meta.env.DEV ? (
        <Container>
          <p className="flex gap-2 rounded-md border border-warning p-4 text-sm text-warning">
            <Info aria-hidden="true" className="size-4 shrink-0" /> {meta.confirmationNote}
          </p>
        </Container>
      ) : null}

      <Container>
        <nav
          aria-label="More projects"
          className="grid gap-4 border-t border-border pt-8 sm:grid-cols-2"
        >
          {previous ? (
            <Button asChild variant="ghost" className="h-auto justify-start whitespace-normal py-3">
              <Link to={paths.project(previous.slug)}>
                <ArrowLeft aria-hidden="true" />
                <span className="text-left">
                  <span className="eyebrow block">Previous</span>
                  {previous.title}
                </span>
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {next ? (
            <Button asChild variant="ghost" className="h-auto justify-end whitespace-normal py-3">
              <Link to={paths.project(next.slug)}>
                <span className="text-right">
                  <span className="eyebrow block">Next</span>
                  {next.title}
                </span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          ) : null}
        </nav>
      </Container>
    </>
  );
}
