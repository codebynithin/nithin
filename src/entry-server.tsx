import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { AppRoutes } from '@/app/app-routes';
import { HeadCollectorContext, type HeadCollector } from '@/components/seo/head-collector';
import { renderHeadTags, type HeadData } from '@/components/seo/head';
import { routerBasename } from '@/lib/paths';
import { themeInitScript } from '@/features/theme/theme';
import { profile } from '@/content/profile';

export { getStaticRoutes } from '@/app/static-routes';
export { themeInitScript };

/** Public contact address used for /.well-known/security.txt. */
export const securityContactEmail = profile.email;

/** Renders one route to HTML for build-time prerendering. */
export function render(path: string): { html: string; head: string; noindex: boolean } {
  let head: HeadData | null = null;
  const collector: HeadCollector = {
    collect: (data) => {
      head = data;
    },
  };
  const basename = routerBasename() ?? '';
  const html = renderToString(
    <StrictMode>
      <HeadCollectorContext value={collector}>
        <StaticRouter location={`${basename}${path}`} basename={routerBasename()}>
          <AppRoutes />
        </StaticRouter>
      </HeadCollectorContext>
    </StrictMode>,
  );
  const collected = head as HeadData | null; // assigned synchronously during renderToString
  if (!collected) throw new Error(`Route ${path} did not render a <Seo> component.`);
  return { html, head: renderHeadTags(collected), noindex: collected.noindex ?? false };
}
