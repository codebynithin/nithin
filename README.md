# codebynithin.com

Source for the portfolio of **Nithin V**, Tech Lead / Solution Architect and UI Team Lead. The site is a React single-page app that is **prerendered to static HTML at build time** and deployed to GitHub Pages at [codebynithin.com](https://codebynithin.com).

## Technology

| Area            | Choice                                                                      |
| --------------- | --------------------------------------------------------------------------- |
| UI              | React 19, TypeScript (strict), Tailwind CSS 4, shadcn/ui conventions        |
| Routing         | React Router 7 (declarative mode), prerendered per route                    |
| Build           | Vite 8 (client + SSR build), `scripts/prerender.mjs`                        |
| Content         | Local MDX 3 files validated with Zod at build time, Shiki code highlighting |
| Motion          | Motion (`motion/mini`, WAAPI-based page transitions only)                   |
| Icons           | Lucide React (+ inline GitHub/LinkedIn marks)                               |
| Testing         | Vitest + React Testing Library, Playwright + axe-core                       |
| Quality         | ESLint 9 (typescript-eslint strict, jsx-a11y, react-hooks), Prettier 3      |
| Hosting / CI/CD | GitHub Pages via the official Pages actions, GitHub Actions CI              |

Version notes: React Router is pinned to **7.x** as requested (8.x is current upstream). TypeScript is on **6.0** because typescript-eslint does not yet support TypeScript 7. ESLint stays on 9 because `eslint-plugin-jsx-a11y` does not yet declare ESLint 10 support.

## Prerequisites

- Node.js 26+ (CI and deploy use the version in `.nvmrc`, Node 26 LTS)
- npm 11+

## Commands

```bash
npm ci                 # install exactly what package-lock.json specifies
npm run dev            # dev server with HMR at http://localhost:5173
npm run lint           # ESLint
npm run format         # Prettier (write)  ·  npm run format:check to verify
npm run typecheck      # tsc -b (app, build scripts, tests)
npm test               # Vitest unit/component tests (npm run test:watch for watch mode)
npm run build          # typecheck → client build → SSR build → prerender into dist/
npm run preview        # serve dist/ with GitHub Pages semantics at http://localhost:4173
npm run test:e2e       # Playwright (needs `npm run build` first; uses the preview server)
npm run audit:prod     # npm audit for runtime dependencies (fails on high/critical)
npm run images         # regenerate WebP variants in public/images/optimized/
npm run og-image       # regenerate public/og-image.png (1200×630)
```

Dependency ranges use `~` (patch updates only), never `^`. `.npmrc` sets `save-prefix=~` so `npm install <pkg>` follows this automatically.

A husky pre-commit hook (installed by `npm ci` via the `prepare` script) runs lint-staged: ESLint `--fix` and Prettier on staged files only, per `.lintstagedrc.json`. The commit is blocked if ESLint reports any error or warning.

For Playwright, install a browser once with `npx playwright install chromium`. If a Chromium binary is already available, point at it with `PW_CHROMIUM_PATH=/path/to/chrome npm run test:e2e`.

## Folder structure

```
tooling/               Node-side build code: content loader + Vite plugins (+ their tests)
content/
  projects/*.mdx       One file per project (file name = slug)
  articles/*.mdx       One file per article (none published yet)
e2e/                   Playwright end-to-end and accessibility tests
public/                Static files copied as-is (CNAME, images, resume, analytics.js)
scripts/               prerender, GitHub Pages-like static server, image + OG generators
src/
  app/                 Routes, root layout, navigation config, static route list
  components/
    layout/            Header, footer, mobile nav, containers, headings
    mdx/               Typed components used when rendering MDX
    seo/               <Seo>, head rendering, JSON-LD builders
    ui/                shadcn-style primitives (Button, Badge, ExternalLink, icons)
  content/             Profile data (experience, skills…), schemas, content API
  features/            One folder per page/feature (home, about, projects, theme…)
  lib/                 Paths, site constants, link helpers, cn()
  styles/globals.css   Tailwind entry + design tokens (light and dark)
  test/                Test setup and helpers
  entry-client.tsx     Hydrates prerendered HTML (or renders fresh on 404.html)
  entry-server.tsx     Renders a route to HTML during prerendering
```

## Content

Profile content (biography, experience, skills, certifications, contact details) lives in `src/content/profile.ts`. It was migrated from the previous site and its published resume; edit it there. Projects and articles are MDX files.

### Adding or updating a project

Create `content/projects/<slug>.mdx`:

```mdx
---
title: 4Health
slug: 4health # lowercase kebab-case, must match the file name
summary: One or two sentences (20–320 characters) used in lists and meta descriptions.
category: Platform # Platform | Website
featured: true # optional, featured projects appear on the home page
order: 2 # optional, lower comes first (default 100)
organization: Sorice Solutions # optional
period: 2020 – Present # optional
url: https://4health.me/ # optional, must be https
tags: [Healthcare, Patient experience] # optional
image: # optional
  src: /images/optimized/example-card.webp # must exist under public/
  alt: Describe what the screenshot shows
  width: 640
  height: 427
confirmationNote: Shown only in dev, for facts that still need confirming. # optional
---

## Overview

Markdown/MDX body…
```

### Adding an article

Create `content/articles/<slug>.mdx`:

````mdx
---
title: Designing multi-tenant UIs
slug: designing-multi-tenant-uis
summary: A short description used in lists, meta descriptions, and structured data.
publishedAt: 2027-01-15 # YYYY-MM-DD
updatedAt: 2027-02-01 # optional, not before publishedAt
category: Architecture
tags: [Angular, Architecture]
featured: false # optional
draft: true # optional; drafts show in `npm run dev` only
---

Body with **Markdown**, tables (GFM), and fenced code blocks:

```ts
export const answer = 42;
```
````

The first published article automatically appears on `/articles/`, gets its own route, a sitemap entry, and `BlogPosting` structured data. Category filters appear once there are two or more categories.

### Validation rules

The build fails with file-level messages when:

- frontmatter is missing, is invalid YAML, has unknown keys, or fails the schema (`src/content/schema.ts`)
- a slug is not kebab-case, does not match the file name, or is duplicated
- an image path does not exist under `public/`
- dates are not `YYYY-MM-DD`, or `updatedAt` precedes `publishedAt`

### Images and assets

Put source images in `public/images/portfolio/` named `<name>-600.png` (card) and `<name>-300.png` (thumbnail), then run `npm run images` to generate WebP variants in `public/images/optimized/` and commit them. Always set `width`, `height`, and meaningful `alt` text. Reference public files with absolute paths (`/images/...`); the code prefixes the configured base path.

## Theme and design tokens

Colours are CSS variables in `src/styles/globals.css` (`:root` for light, `:root.dark` for dark), mapped to Tailwind utilities via `@theme inline` (`bg-surface`, `text-muted-foreground`, `text-link`, `border-border-strong`…). The dark theme uses the brand palette (background `#0B1120`, surface `#111C32`, primary `#2563EB`, accent `#38BDF8`, text `#F8FAFC`). `tooling/theme-contrast.test.ts` checks every text/background and UI-boundary pairing against WCAG 2.2 AA, so update both together.

The default theme mode is **System**: it follows the operating-system colour scheme, including live changes. The header toggle cycles **System → Light → Dark**. An explicit Light or Dark choice is stored in `localStorage` under `theme` (the same key as the previous site), and choosing System removes it. An inline script in `<head>` applies the right class before first paint, so there is no flash of the wrong theme.

## Holiday effect

From 20 December to 2 January every year (visitor's local date), the site shows snow behind the content, a string of lights under the header, and a small greeting; fireworks join in from 27 December. The dates live in `src/features/holidays/season.ts`. The scene is a separate chunk that is downloaded only in season. Visitors can turn it off for the season from the greeting (stored in `localStorage` under `holiday-effect-dismissed`), and nothing moves when reduced motion is preferred.

## Routing on GitHub Pages

GitHub Pages is a static host with no rewrites. Instead of a `404.html` redirect hack or hash URLs, every public route is **prerendered** to `dist/<route>/index.html`:

- `/projects/4health/` is served directly (200) and then hydrated; refresh and deep links work.
- `/projects/4health` (no slash) is redirected by GitHub Pages to the slash form, which is also the canonical URL.
- Unknown URLs get `dist/404.html` with HTTP 404. The client detects that the prerendered page doesn't match the URL and renders the router's not-found view (for example, "Project not found" for an unknown slug).

`npm run preview` uses `scripts/static-server.mjs`, which reproduces those three behaviours; the Playwright suite runs against it.

### Base path

The production site uses the custom domain, so the base path is `/`. To deploy as a project page (`https://<user>.github.io/<repo>/`), build with `BASE_PATH=/<repo>/ npm run build`; assets, router basename, and links follow it. Canonical URLs and the sitemap always use `https://codebynithin.com` (see `src/lib/site.ts` and `scripts/prerender.mjs`).

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` runs on every push to `master` (and manually): it installs with `npm ci`, runs the unit tests, builds, and publishes `dist/` with `actions/upload-pages-artifact` + `actions/deploy-pages`. Permissions are limited to `contents: read`, `pages: write`, `id-token: write`, with a non-cancelling `pages` concurrency group. No secrets are needed.

One-time repository settings:

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.** (The previous setup published the `gh-pages` branch with a `BUILD_TOKEN` secret; that workflow is removed and the secret is no longer used.)
2. **Custom domain:** `codebynithin.com` (also kept in `public/CNAME`). Enable **Enforce HTTPS** once the certificate is issued.
3. DNS for an apex domain: `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (and `AAAA` to `2606:50c0:8000::153` … `8003::153` if you want IPv6). Keep the domain verified under the account's Pages settings.
4. Optionally, protect the `github-pages` environment so only `master` can deploy.

The `docs/` folder on `master` is the previous manual deploy output; it is not used by the Actions deployment and can be deleted once the new deployment is confirmed.

## CI

`.github/workflows/ci.yml` runs on pull requests and pushes to `master`/`development`: `npm ci`, lint, format check, type-check, unit tests, production build (which also validates content and prerenders), dependency audit, then Playwright end-to-end and axe accessibility tests against the built site. Failures fail the workflow; nothing is suppressed.

**Audit policy:** runtime dependencies fail on `high` or `critical` advisories (`npm run audit:prod`); the full tree, including dev tooling, fails only on `critical`. Dependabot (`.github/dependabot.yml`) opens weekly grouped updates for npm and GitHub Actions against `development`. It ignores TypeScript ≥ 6.1, ESLint/`@eslint/js` ≥ 10, and React Router ≥ 8 until typescript-eslint and eslint-plugin-jsx-a11y support them (and a v8 router upgrade is planned); remove those `ignore` entries when the blockers clear.

## SEO

Each route renders its own `<title>`, description, canonical URL, Open Graph and Twitter card tags into the prerendered HTML. The home and about pages include `Person` and `WebSite` JSON-LD; articles include `BlogPosting`. `sitemap.xml` (all public routes) and `robots.txt` are generated during prerendering. Not-found pages are `noindex`.

## Security and privacy

- TypeScript strict mode; ESLint forbids `any`, non-null assertions, `eval`, `new Function`, and `dangerouslySetInnerHTML`.
- MDX is **trusted, repository-authored content** compiled at build time. Nothing is fetched or evaluated at runtime; never add remote or user-submitted MDX.
- MDX links only allow `https:`, `mailto:`, relative, and hash URLs; others render as text. External links get `target="_blank"` and `rel="noopener noreferrer"`.
- There are no secrets in this project. Anything in a `VITE_*` variable or the bundle is public; do not put credentials in frontend code or env files.
- Keep GitHub **secret scanning** and **push protection** enabled (Settings → Code security). If a secret is ever committed, rotate it first, then remove it from history.
- Google Analytics 4 (ID `G-X1921TD2E0`, carried over from the previous site) loads only in production builds.

### Security headers

GitHub Pages cannot set custom HTTP response headers, so the site applies everything a static page can control itself, and documents the rest.

**Shipped with every page (works on GitHub Pages today):**

| Control                 | How                                                                                | Notes                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content-Security-Policy | `<meta http-equiv>` written by `scripts/prerender.mjs`                             | `script-src` allows only same-origin files, the SHA-256 hash of the inline theme script and Google Tag Manager; no `unsafe-inline`/`unsafe-eval`. `script-src-attr 'none'`, `object-src`/`frame-src`/`child-src`/`worker-src`/`media-src 'none'`, `base-uri 'self'`, `form-action 'none'`, `upgrade-insecure-requests`. |
| Referrer-Policy         | `<meta name="referrer" content="strict-origin-when-cross-origin">` in `index.html` |                                                                                                                                                                                                                                                                                                                         |
| Safe external links     | `rel="noopener noreferrer"` on every `target="_blank"` link                        |                                                                                                                                                                                                                                                                                                                         |
| security.txt (RFC 9116) | `/.well-known/security.txt`, generated at build                                    | `Expires` is set one year after each deploy, so it stays valid as long as the site is redeployed yearly.                                                                                                                                                                                                                |
| HTTPS                   | GitHub Pages "Enforce HTTPS"                                                       | Keep it enabled under Settings → Pages.                                                                                                                                                                                                                                                                                 |

`style-src` keeps `'unsafe-inline'` because prerendered markup uses style attributes (timeline bars, Shiki code colours) and the Radix dialog injects a scroll-lock `<style>`. `e2e/security.spec.ts` checks the policy on every page type and fails on any CSP violation, so a new inline script or third-party resource must be added to the policy in `scripts/prerender.mjs`.

**Not possible on GitHub Pages** (browsers ignore these in a `<meta>` tag, or they only exist as headers): `Strict-Transport-Security` with your own `max-age`/`preload`, `X-Frame-Options` / CSP `frame-ancestors` (clickjacking), `X-Content-Type-Options: nosniff`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, and CSP reporting (`report-to`). The old `docs/_headers` file was for Netlify and has no effect on Pages.

**Option: put Cloudflare in front of GitHub Pages** (free plan) to add them:

1. Add `codebynithin.com` to Cloudflare and switch the domain's nameservers to Cloudflare. Keep the existing GitHub Pages DNS records, proxied (orange cloud).
2. SSL/TLS → Overview: **Full (strict)**. Edge Certificates: **Always Use HTTPS** on, and enable **HSTS** (start with a short max-age, then raise to 1 year; only add preload once you are sure every subdomain serves HTTPS).
3. Rules → Transform Rules → **Modify Response Header**, for all incoming requests, set:

   ```
   X-Content-Type-Options: nosniff
   X-Frame-Options: DENY
   Content-Security-Policy: frame-ancestors 'none'
   Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
   Cross-Origin-Opener-Policy: same-origin
   Cross-Origin-Resource-Policy: same-origin
   ```

   The header CSP above only adds `frame-ancestors`; browsers enforce it together with the page's meta CSP, so the rest of the policy stays in one place (`scripts/prerender.mjs`).

4. Verify with `curl -sI https://codebynithin.com/` or securityheaders.com.

With the proxy on, GitHub Pages may be unable to renew its own Let's Encrypt certificate; that is fine with Full (strict) only while the origin certificate is valid, so if Pages reports a certificate problem, use **Full** instead of Full (strict).

## Known limitations and troubleshooting

- **Clicks before hydration:** the page is readable instantly, but interactive controls (theme toggle, filters, quick links) respond once the JavaScript bundle has loaded.
- **Large JS bundle warning:** the main chunk is about 115 kB gzipped (React DOM is most of it). The quick-links palette and mobile menu are split into lazy chunks.
- **Build fails with "Content validation failed":** read the listed file and field, fix the frontmatter, and rebuild.
- **Playwright can't find a browser:** run `npx playwright install chromium` or set `PW_CHROMIUM_PATH`.
- **A new page doesn't appear on GitHub Pages:** add it to `src/app/static-routes.ts` so it is prerendered and listed in the sitemap.
