import { PROJECT_CATEGORIES } from '@/content/categories';
import type { ProjectMeta } from '@/content/schema';

export type ProjectFilter = 'All' | (typeof PROJECT_CATEGORIES)[number];

export function availableFilters(projects: ProjectMeta[]): ProjectFilter[] {
  const present = PROJECT_CATEGORIES.filter((category) =>
    projects.some((project) => project.category === category),
  );
  return present.length > 1 ? ['All', ...present] : [];
}

export function filterProjects(projects: ProjectMeta[], filter: ProjectFilter): ProjectMeta[] {
  return filter === 'All' ? projects : projects.filter((project) => project.category === filter);
}
