# Resume

A two-page A4 resume that uses the portfolio's design language: the site's dark theme for the
sidebar, its light theme for the main column, IBM Plex Sans and IBM Plex Mono, and the same
eyebrow labels, career timeline, and project cards.

| File                  | Purpose                                                       |
| --------------------- | ------------------------------------------------------------- |
| `Nithin_V_Resume.pdf` | The generated resume                                          |
| `resume.html`         | Editable content; each `.page` element is exactly one A4 page |
| `resume.css`          | Styles and design tokens (mirrors `src/styles/globals.css`)   |
| `build-pdf.mjs`       | Renders the HTML to PDF with Playwright's Chromium            |
| `fonts/`              | IBM Plex font files (SIL Open Font License, see `fonts/`)     |

## Regenerate the PDF

From the repository root, after `npm ci`:

```sh
npx playwright install chromium   # once, if Playwright's browser is not installed yet
node resume/build-pdf.mjs
```

If Chromium lives somewhere else, point the script at it:

```sh
PW_CHROMIUM_PATH=/path/to/chromium node resume/build-pdf.mjs
```

The script waits for the fonts, prints a warning and exits non-zero if any column overflows
its page, and writes `resume/Nithin_V_Resume.pdf` (A4, embedded fonts, selectable text, tagged,
clickable links). It also copies the PDF to `public/downloads/resume-nithin-v.pdf`,
the file behind the site's "Resume (PDF)" button, so the two stay identical.

To preview while editing, open `resume/resume.html` in a browser. Use the browser's print
preview (A4, margins "None", background graphics on) to see the exact page breaks.

## Editing rules

- Content comes from the portfolio: `src/content/profile.ts` and `content/projects/*.mdx`.
  Update those first, then mirror the change here, so the site and the resume do not drift.
- Pages are fixed size and break by hand. If a page overflows, shorten the text or move a whole
  job, project, or sidebar section to the other page; do not split a section across pages.
- Keep body text at 9.6pt or larger.
- If the site's colour tokens change, update the `--d-*` (dark) and `--l-*` (light) variables at
  the top of `resume.css`.

## Checking the output

```sh
pdfinfo resume/Nithin_V_Resume.pdf               # 2 pages, A4, Tagged: yes
pdffonts resume/Nithin_V_Resume.pdf              # every font embedded
pdftotext -raw resume/Nithin_V_Resume.pdf -      # text order an ATS will read
pdftoppm -r 110 -png resume/Nithin_V_Resume.pdf /tmp/resume   # page images
```
