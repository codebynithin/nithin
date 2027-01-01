import { fileURLToPath, URL } from 'node:url';
import mdx from '@mdx-js/rollup';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import rehypePrettyCode, { type Options as PrettyCodeOptions } from 'rehype-pretty-code';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import { defineConfig } from 'vite';
import { contentPlugin } from './tooling/content-plugin.ts';
import { htmlPlugin } from './tooling/html-plugin.ts';

/**
 * Base path for the deployed site. The production site uses the custom domain
 * codebynithin.com, so the default is "/". For a project-page deployment
 * (https://<user>.github.io/<repo>/), build with BASE_PATH=/<repo>/.
 */
const base = process.env.BASE_PATH ?? '/';
if (!base.startsWith('/') || !base.endsWith('/')) {
  throw new Error(`BASE_PATH must start and end with "/" (received "${base}").`);
}

const prettyCodeOptions: PrettyCodeOptions = {
  theme: { light: 'github-light-default', dark: 'github-dark-dimmed' },
  keepBackground: false,
  defaultLang: 'plaintext',
};

export default defineConfig({
  base,
  define: {
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
  plugins: [
    contentPlugin(),
    htmlPlugin(),
    {
      enforce: 'pre',
      ...mdx({
        remarkPlugins: [remarkFrontmatter, remarkGfm],
        rehypePlugins: [[rehypePrettyCode, prettyCodeOptions]],
        providerImportSource: '@mdx-js/react',
      }),
    },
    react({ include: /\.(mdx|tsx?|jsx?)$/ }),
    tailwindcss(),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  ssr: {
    noExternal: ['@fontsource-variable/ibm-plex-sans', '@fontsource/ibm-plex-mono'],
  },
});
