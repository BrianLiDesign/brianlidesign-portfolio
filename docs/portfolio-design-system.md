# Portfolio design system · Homepage pilot

The homepage pairs a personal introduction with a project index. Each row gives a reader one engineering idea and a visual clue. The next section explores one question in depth. Reserve the editorial type for a story about people.

## Scope

[HomePage](../src/app/page.tsx) imports [portfolio.css](../src/styles/portfolio.css) and sets the `portfolio` class on its wrapper to opt into the folio theme. [About](../src/app/about/page.tsx) uses the same role tokens through its [CSS Module](../src/app/about/about.module.css), with display type for headings, Georgia for the personal story, and ruled rows for experience. The [Case Studies index](../src/app/case-studies/page.tsx) uses those roles in its [CSS Module](../src/components/sections/case-study-grid.module.css), with project titles and roles on the left and technical previews on the right. Rows stack at 560px and below.

The [KERES case study](../src/components/keres/keres-case-study.tsx) uses the folio roles in its [CSS Module](../src/components/keres/keres-case-study.module.css). The introduction pairs with the existing replay, followed by ruled contribution and deep-dive rows. The module styles the evidence controls on this route.

ReBalance, Spontus, Flip That Digit, Operation Surf, and Vybe Tutor use the [case-study detail CSS Module](../src/components/sections/case-study-detail.module.css) for their folio layouts. Gallery images fit their frames without cropping, technical deep dives use ruled rows, and code excerpts support keyboard scrolling. Spontus presents the risk and control matrix as a table that fits narrow viewports and keeps the trust pipeline visible with reduced motion. Flip That Digit keeps the state labels beside the interactive seven-segment display on narrow screens. Operation Surf fits all five permission columns at 320px and keeps the API workflow steps visible with reduced motion. Vybe Tutor keeps its native video controls and shows all five tutoring steps with reduced motion.

Tokens are defined in [tokens.css](../src/styles/tokens.css). See [ADR-0004](adr/0004-page-themes-over-one-foundation.md). The shared header, menu, contact block and footer live in [globals.css](../src/styles/globals.css).

Current homepage order: **HeroSection** (introduction and the **ProofChips** project index) → **FlagshipKeres** → **CommunityBridge** → **HowIWork** → **DebugLogTeaser**, then the shared contact block and footer.

## Visual reference

Run `npm run dev` and open <http://localhost:3000/design-reference>. The page renders the real tokens (values read from the live stylesheet), type roles, buttons and links, the project index, a long-title row, the field-story frame, all three KERES replay variants and the debug note. It exists only under `next dev`: the file is named `page.dev.tsx`, and [next.config.ts](../next.config.ts) adds that extension only in development, so the route never reaches the static export, the sitemap or navigation.

## Role tokens

| Role | Token | Usage |
| --- | --- | --- |
| Canvas and rule | `--color-paper`, `--rule` | Separate rows with a single line |
| Action and focus | `--color-accent` | Dark teal on paper; light cyan inside the dark debug note (local override) |
| Reading copy | `--color-copy` | Body copy on paper |
| Introduction | `--type-title` | Lexend Deca, 2.4–3.55rem, one h1 |
| Section | `--type-heading` | Lexend Deca, 2–2.875rem |
| Project | `--type-project` | Lexend Deca, 1.65–2.4rem |
| Field story | `--font-story` | Georgia at the introduction scale, with system fallbacks |
| Metadata | `--type-label` | JetBrains Mono at 0.75rem, short labels only |
| Reading text | `.folio-body` | System sans, 1.0625rem, 1.55 line height, 52ch limit |
| Spacing | `--space-unit`, `--space-gap`, `--space-section` | 8px base at default zoom, fluid row and section spacing |
| Layout | `.folio-frame`, `--space-gutter` | Center content within the 1180px measure |
| Motion | `--motion-color` | 160ms for color changes, zero with reduced motion |

Small mono labels on paper use `--color-teal-dark`, not `--color-teal`: teal measures 4.36:1 at 11px, below the 4.5:1 minimum.

## Components in use

- [HeroSection](../src/components/sections/hero-section.tsx) uses SectionLabel, the portrait from PortfolioImage, and the tracked résumé link. Keep **View replay** and **Download resume** as distinct actions.
- [ProofChips](../src/components/sections/proof-chips.tsx) maps the selected projects from [site content](../src/content/site.ts). The KERES ring is a schematic illustration; the interactive replay below it is an abstract simulation.
- [ProjectRow](../src/components/ui/project-row.tsx) is one link with one tab stop. Pass a decorative image or SVG as children, a concise category, the project title, and a plain-language summary. The href must end in the case-study slug, because analytics reads it.
- [PortfolioImage](../src/components/ui/portfolio-image.tsx) renders responsive WebP candidates listed in [portfolio-images.json](../src/content/portfolio-images.json).
- [FlagshipKeres](../src/components/sections/flagship-keres.tsx) pairs an engineering question with the problem, role, boundary and evidence, plus the replay controls. Scrolling alone leaves the replay at formation. **View KERES replay** starts the sequence when the diagram comes into view. Use **Play** directly on the diagram or select a phase manually with reduced motion.
- [CommunityBridge](../src/components/sections/community-bridge.tsx) pairs a personal account with a captioned photograph. Use meaningful alternative text here.
- [DebugLogTeaser](../src/components/sections/debug-log-teaser.tsx) shows one Failure / Decision / Test entry and links to the full debug-log entry.

```tsx
<ProjectRow
  number={2}
  title="ReBalance"
  category="Sensor feedback"
  href={routes.rebalance}
  proof="Four pressure sensors and a Web Serial connection turn noisy readings into a balance cue."
>
  <PortfolioImage asset="rebalance" alt="" />
</ProjectRow>
```

## Review states

At 960px and below, the introduction and story stack. At 600px and below, row descriptions span the full width. Check long project names at 320px (the reference page has a long-title row). Tab into each row to see the focus outline and underline, then press Enter to open its case study. Hover uses the same title emphasis. Check the phase buttons with reduced motion on and off. The automated suites cover most of this (see [browser tests](browser-tests.md)); the manual list there covers the rest.

## P3 cleanup history

P3 removed What I Build, Signal Ribbon, the evidence-trace and ocean-line motifs, and the rotating hero animation panel with its two animations and content file. The original Linux comparison covered the removal of their styles as well. The Windows stabilization build includes the restored global styles and keeps the dark-teal mobile navigation label and contact hover color.
