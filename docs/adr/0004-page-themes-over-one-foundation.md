# Page themes over one token foundation

Status: Accepted 2026-12-19.

Some routes should look different. The homepage pilot uses an editorial "folio" treatment (Georgia for field stories, larger project titles, row-based index), while the case-study and debug routes keep the lab-notebook treatment. Before this decision the pilot defined its own `--folio-*` tokens and breakpoints beside `globals.css`, so a page's look was tied to which stylesheet it loaded.

Routes may differ by theme. They may not differ by foundation. `src/styles/tokens.css` is the only place tokens are defined. Shared role tokens (`--color-accent`, `--color-copy`, `--rule`, `--font-story`, `--type-title`, `--type-heading`, `--type-project`, `--type-label`, `--space-unit`, `--space-gap`, `--space-section`, `--space-gutter`, `--motion-color`) name what a value is for. A theme changes role values, never names or breakpoints. The homepage opts into the folio theme with the `.portfolio` wrapper; a section may override a role locally, as the dark debug note does for `--color-accent`.

## Considered options

Adopt the folio treatment on every route now. Rejected: the target look for the evidence routes isn't settled, and the rollout budget is a few hours.

Remove the pilot. Rejected: the pilot is the newer, cleaner direction (no `!important`, token-based, scoped).

Keep the pilot as a second, independent system. Rejected: two token sets and two breakpoint sets drift apart, and every new page has to pick one.

## Consequences

The 2026-12-19 move renamed `--folio-*` to role tokens in `tokens.css` with no visual change (verified by the visual regression suite). Which routes get which theme is decided during the rollout, one route at a time. New routes use the notebook treatment until then. Breakpoints still need aligning with ADR-0003 as part of that rollout, because the change shifts layout between 560–600px and 960–980px. Each route's styles move into a CSS Module when the route is restyled (ADR-0001).
