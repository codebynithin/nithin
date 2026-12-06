/// <reference types="vite/client" />

declare module 'virtual:content' {
  import type { ArticleMeta, ProjectMeta } from '@/content/schema';
  /** Validated at build time by tooling/content-plugin.ts. */
  export const projects: ProjectMeta[];
  export const articles: ArticleMeta[];
}

declare module '*.mdx' {
  import type { ComponentType } from 'react';
  import type { MDXComponents } from 'mdx/types';
  const MDXContent: ComponentType<{ components?: MDXComponents }>;
  export default MDXContent;
}

/** Calendar year at build time, injected by Vite `define`. */
declare const __BUILD_YEAR__: number;
