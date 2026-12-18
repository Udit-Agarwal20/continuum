# Architecture

## Current request path

Astro renders `src/pages/index.astro` into `dist/index.html`. `BaseLayout.astro` owns document metadata, two font preloads, the skip link, sticky header and focusable main landmark. `Origin.astro` renders the chapter, one real heading, description, ordinary links and a figure. The browser chooses a lossless poster using `picture` before any JavaScript runs.

| Location | Responsibility |
| --- | --- |
| `src/components/layout` | Header, shared mobile links, native modal and a no-script disclosure |
| `src/components/interactive` | System motion preference, user override and synchronized controls |
| `src/components/sections` | Chapter content and composition, starting with Origin |
| `src/data` | Approved introduction and working fragment destinations |
| `src/styles` | Global reset, semantic role tokens, fluid type and motion rules |
| `src/engine` | DOM-free stream-function math and a typed interface for a future renderer |
| `public` | Three figures, licensed fonts and license notices copied unchanged at build time |
| `tests` | Vitest unit cases, Playwright journeys and axe scans |
| `Continuum` and `docs` | Read-only reference library and implementation records, both outside the static site |

## Dependency choices

Astro 7.5.2 generates static HTML and bundles small component scripts. @lucide/astro 1.94.0 renders SVG icons at build time. TypeScript 6.0.3 and @astrojs/check 0.9.12 check strict types, including indexed access. Vitest 5.1.2 runs mathematical tests. @playwright/test 1.66.1 and @axe-core/playwright 4.14.1 exercise the built page. Exact versions are locked in `package-lock.json`.

## Extension points

1. After review, append chapters 02–08 in order. Use the same shell, scoped surfaces, scroll padding and real `#contact` target. Replace preview URLs with local links as destinations become available. Consult the local route map in the private handoff.
2. Share project, article and experiment layouts as their content appears. Use typed records and Astro collections for project and note metadata. Load MDX, KaTeX and Shiki only when publishing article layouts.
3. Add the graphics host around the existing figure. Defer scientific islands and backend imports to their routes. Keep a readable HTML explanation and a poster through context loss or initialization failure.
4. Before release, verify content, external actions, actual HTTP errors and performance against the target host. Static output can be deployed independently of the source and handoff.
