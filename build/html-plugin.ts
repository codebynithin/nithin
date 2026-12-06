import type { Plugin } from 'vite';
import { themeInitScript } from '../src/features/theme/theme.ts';

const ANALYTICS_ID = 'G-X1921TD2E0';

/**
 * - Inlines the no-flash theme script (dev and build).
 * - Adds Google Analytics only to production builds.
 */
export function htmlPlugin(): Plugin {
  let isBuild = false;
  return {
    name: 'portfolio-html',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const withTheme = html.replace(
          /<script>\s*\/\*theme-init\*\/\s*<\/script>/,
          `<script>${themeInitScript}</script>`,
        );
        if (!isBuild) return withTheme;
        return withTheme.replace(
          '</head>',
          `  <script async src="https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}"></script>\n    <script src="/analytics.js" defer></script>\n  </head>`,
        );
      },
    },
  };
}
