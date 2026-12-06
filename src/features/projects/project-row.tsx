import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import type { ProjectMeta } from '@/content/schema';
import { paths } from '@/lib/paths';

interface ProjectRowProps {
  project: ProjectMeta;
  index: number;
  headingLevel?: 'h2' | 'h3';
}

/** A project as a full-width row: index, title, context, summary. The whole row is one link. */
export function ProjectRow({ project, index, headingLevel = 'h3' }: ProjectRowProps) {
  const Heading = headingLevel;
  return (
    <li className="group relative grid gap-3 border-t border-border py-7 sm:grid-cols-[4rem_1fr_auto] sm:gap-6">
      <span aria-hidden="true" className="font-mono text-sm text-muted-foreground">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Heading className="text-xl font-semibold tracking-tight">
            <Link
              to={paths.project(project.slug)}
              className="after:absolute after:inset-0 after:content-[''] group-hover:text-link"
            >
              {project.title}
            </Link>
          </Heading>
          <Badge variant="outline">{project.category}</Badge>
        </div>
        {project.organization ? (
          <p className="mt-1 text-sm text-muted-foreground">
            {project.organization}
            {project.period ? ` · ${project.period}` : null}
          </p>
        ) : null}
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{project.summary}</p>
      </div>
      <ArrowRight
        aria-hidden="true"
        className="hidden size-5 self-center text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-link sm:block"
      />
    </li>
  );
}
