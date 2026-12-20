# Architecture

This site is a Next.js App Router application exported as static HTML for GitHub Pages.

## Runtime Model

- `next.config.ts` uses `output: "export"` so `npm run build` emits the deployable site into `out/`.
- The site does not use API routes, server actions, middleware, or other server-only Next.js features.
- Static files live under `public/` and are referenced by root-relative URLs such as `/assets/documents/Brian_Li_Portfolio_Resume.pdf`.

## Source Layout

- `src/app/` owns routes.
- `src/components/sections/` maps to the Figma page sections.
- `src/components/rebalance/` owns the interactive pressure demo.
- `src/components/keres/` owns the KERES replay, formation explorer, architecture interaction, and custom case-study composition.
- `src/components/visuals/` owns SVG and decorative technical motifs.
- `src/components/dev/` owns helpers for the development-only design reference.
- `src/content/` owns editable copy and project/debug data.
- `src/lib/` owns route constants, metadata, and pure logic.
- `src/styles/` owns design tokens (`tokens.css`), global styling (`globals.css`) and the homepage folio theme (`portfolio.css`). See ADR-0004.
- `tests/browser/` owns the Playwright accessibility and visual regression suites; `scripts/serve-out.mjs` serves `out/` for them.
- `src/app/design-reference/page.dev.tsx` is a development-only route (`pageExtensions` in `next.config.ts`).

## Design Direction

The accepted visual baseline is a light systems lab notebook: large black type, thin technical borders, teal signal accents, restrained orange raw-data marks, and subtle Hawaii/community line motifs.
