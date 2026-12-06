import type { ComponentType } from 'react';
import type { MDXComponents } from 'mdx/types';
import { articles as articleMeta, projects as projectMeta } from 'virtual:content';
import type { ArticleMeta, ProjectMeta } from './schema';

type MdxBody = ComponentType<{ components?: MDXComponents }>;

/*
 * MDX bodies are compiled at build time by @mdx-js/rollup. Only repository-authored
 * files under /content are included; nothing is fetched or evaluated at runtime.
 */
const projectBodies = import.meta.glob<MdxBody>('/content/projects/*.mdx', {
  eager: true,
  import: 'default',
});
const articleBodies = import.meta.glob<MdxBody>('/content/articles/*.mdx', {
  eager: true,
  import: 'default',
});

export interface Entry<T> {
  meta: T;
  Body: MdxBody;
}

function attachBody<T extends { file: string }>(
  meta: T,
  bodies: Record<string, MdxBody>,
): Entry<T> {
  const Body = bodies[meta.file];
  if (!Body) throw new Error(`No compiled MDX body found for ${meta.file}.`);
  return { meta, Body };
}

export function getProjects(): ProjectMeta[] {
  return projectMeta;
}

export function getFeaturedProjects(): ProjectMeta[] {
  return projectMeta.filter((project) => project.featured);
}

export function getProject(slug: string | undefined): Entry<ProjectMeta> | null {
  const meta = projectMeta.find((project) => project.slug === slug);
  return meta ? attachBody(meta, projectBodies) : null;
}

export function getArticles(): ArticleMeta[] {
  return articleMeta;
}

export function getArticle(slug: string | undefined): Entry<ArticleMeta> | null {
  const meta = articleMeta.find((article) => article.slug === slug);
  return meta ? attachBody(meta, articleBodies) : null;
}

export function getAdjacentProjects(slug: string): {
  previous: ProjectMeta | null;
  next: ProjectMeta | null;
} {
  const index = projectMeta.findIndex((project) => project.slug === slug);
  return {
    previous: index > 0 ? (projectMeta[index - 1] ?? null) : null,
    next: index >= 0 ? (projectMeta[index + 1] ?? null) : null,
  };
}
