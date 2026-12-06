import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { AppRoutes } from '@/app/app-routes';
import { normalizePath, routerBasename } from '@/lib/paths';
import '@/styles/globals.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root is missing from index.html.');

const app = (
  <StrictMode>
    <BrowserRouter basename={routerBasename()}>
      <AppRoutes />
    </BrowserRouter>
  </StrictMode>
);

/*
 * Hydrate only when the prerendered HTML was rendered for this exact path. GitHub Pages
 * serves 404.html for unknown URLs (e.g. an invalid project slug); in that case render
 * fresh so the client-side router decides what to show.
 */
const basename = routerBasename() ?? '';
const currentPath = normalizePath(window.location.pathname.slice(basename.length) || '/');
const prerenderedPath = container.dataset.route;

if (container.hasChildNodes() && prerenderedPath === currentPath) {
  hydrateRoot(container, app);
} else {
  container.replaceChildren();
  createRoot(container).render(app);
}
