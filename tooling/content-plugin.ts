import path from 'node:path';
import type { Plugin } from 'vite';
import { loadArticles, loadProjects } from './content.ts';

const VIRTUAL_ID = 'virtual:content';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

/**
 * Exposes validated project/article metadata as `virtual:content`.
 * Validation failures abort the build with file-level messages.
 * MDX bodies are compiled separately by @mdx-js/rollup and loaded with import.meta.glob.
 */
export function contentPlugin(): Plugin {
  let rootDir = process.cwd();
  let includeDrafts = false;

  return {
    name: 'portfolio-content',
    enforce: 'pre',
    configResolved(config) {
      rootDir = config.root;
      includeDrafts = config.command === 'serve';
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      const projects = loadProjects({ rootDir, includeDrafts });
      const articles = loadArticles({ rootDir, includeDrafts });
      for (const entry of [...projects, ...articles]) {
        this.addWatchFile(path.join(rootDir, entry.file));
      }
      return [
        `export const projects = ${JSON.stringify(projects)};`,
        `export const articles = ${JSON.stringify(articles)};`,
      ].join('\n');
    },
    configureServer(server) {
      const contentDir = path.join(rootDir, 'content');
      const reload = (file: string) => {
        if (!file.startsWith(contentDir) || !file.endsWith('.mdx')) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.add(contentDir);
      server.watcher.on('add', reload);
      server.watcher.on('unlink', reload);
      server.watcher.on('change', reload);
    },
  };
}
