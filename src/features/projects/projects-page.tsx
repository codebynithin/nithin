import { useState } from 'react';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Seo } from '@/components/seo/seo';
import { getProjects } from '@/content';
import { archive, profile, stats } from '@/content/profile';
import { asset, paths } from '@/lib/paths';
import { cn } from '@/lib/cn';
import { availableFilters, filterProjects, type ProjectFilter } from './filter-projects';
import { ProjectRow } from './project-row';

const filterLabels: Record<ProjectFilter, string> = {
  All: 'All',
  Platform: 'Platforms',
  Website: 'Websites',
};

export function ProjectsPage() {
  const projects = getProjects();
  const filters = availableFilters(projects);
  const [filter, setFilter] = useState<ProjectFilter>('All');
  const visible = filterProjects(projects, filter);
  const projectsDelivered = stats.find((stat) => stat.label === 'Projects delivered')?.value;

  return (
    <>
      <Seo
        title="Projects"
        description={`Selected projects by ${profile.name}: healthcare platforms, global enterprise portals, and client websites.`}
        path={paths.projects}
      />
      <PageHeader
        index="04"
        eyebrow="Projects"
        title="Selected work"
        intro={
          <p>
            Healthcare platforms, enterprise portals, and client websites
            {projectsDelivered ? `, from ${projectsDelivered} projects delivered` : ''}.
          </p>
        }
      />

      <Container className="py-12">
        {filters.length > 0 ? (
          <div role="group" aria-label="Filter projects by type" className="flex flex-wrap gap-2">
            {filters.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={filter === option}
                onClick={() => setFilter(option)}
                className={cn(
                  'rounded-md border px-3 py-1.5 text-sm transition-colors',
                  filter === option
                    ? 'border-transparent bg-foreground text-background'
                    : 'border-border-strong text-muted-foreground hover:text-foreground',
                )}
              >
                {filterLabels[option]}
              </button>
            ))}
          </div>
        ) : null}

        <p className="sr-only" aria-live="polite">
          Showing {visible.length} {visible.length === 1 ? 'project' : 'projects'}
        </p>

        {visible.length > 0 ? (
          <ul className="mt-8 border-b border-border" data-testid="project-list">
            {visible.map((project, index) => (
              <ProjectRow key={project.slug} project={project} index={index} headingLevel="h2" />
            ))}
          </ul>
        ) : (
          <p className="mt-8 rounded-md border border-dashed border-border p-8 text-center text-muted-foreground">
            No projects in this category yet.
          </p>
        )}

        <section aria-labelledby="archive-heading" className="mt-24">
          <p className="eyebrow">Archive</p>
          <h2 id="archive-heading" className="mt-3 text-2xl font-semibold tracking-tight">
            Earlier websites and logos
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Design and front-end work from earlier in my career, shown as it appeared in previous
            versions of this portfolio.
          </p>
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {archive.map((item) => (
              <li key={item.title}>
                <figure>
                  <img
                    src={asset(`/images/optimized/${item.image}-thumb.webp`)}
                    alt={`${item.title} ${item.category.toLowerCase()} preview`}
                    width={300}
                    height={300}
                    loading="lazy"
                    decoding="async"
                    className="aspect-square w-full rounded-md border border-border bg-surface-elevated object-cover"
                  />
                  <figcaption className="mt-2 text-sm">
                    <span className="font-medium">{item.title}</span>
                    <span className="block font-mono text-xs text-muted-foreground">
                      {item.category}
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
