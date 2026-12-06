import { getArticles, getProjects } from '@/content';
import { paths } from '@/lib/paths';

/** Every public route that is prerendered to static HTML and listed in the sitemap. */
export function getStaticRoutes(): { path: string; lastmod?: string }[] {
  return [
    { path: paths.home },
    { path: paths.about },
    { path: paths.experience },
    { path: paths.expertise },
    { path: paths.projects },
    ...getProjects().map((project) => ({ path: paths.project(project.slug) })),
    { path: paths.articles },
    ...getArticles().map((article) => ({
      path: paths.article(article.slug),
      lastmod: article.updatedAt ?? article.publishedAt,
    })),
    { path: paths.contact },
  ];
}
