/**
 * Canonical route paths. Paths end with "/" because GitHub Pages serves each
 * prerendered route as <route>/index.html and redirects slash-less URLs.
 */
export const paths = {
  home: '/',
  about: '/about/',
  experience: '/experience/',
  expertise: '/expertise/',
  projects: '/projects/',
  project: (slug: string) => `/projects/${slug}/`,
  articles: '/articles/',
  article: (slug: string) => `/articles/${slug}/`,
  contact: '/contact/',
} as const;

/** Prefixes a public asset path with the configured Vite base path. */
export function asset(publicPath: string): string {
  const base = import.meta.env.BASE_URL;
  return `${base}${publicPath.replace(/^\/+/, '')}`;
}

/** Router basename derived from the Vite base ("/" → undefined). */
export function routerBasename(): string | undefined {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  return base === '' ? undefined : base;
}

/** Normalises a pathname to the trailing-slash form used for canonical URLs. */
export function normalizePath(pathname: string): string {
  const clean = pathname.split(/[?#]/)[0] ?? '/';
  if (clean === '' || clean === '/') return '/';
  return clean.endsWith('/') ? clean : `${clean}/`;
}
