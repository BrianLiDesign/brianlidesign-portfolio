# Design QA

## Case Studies index folio rollout

`/case-studies` now uses the homepage’s role tokens for typography, spacing, focus rings, and ruled project rows. The index retains all existing project copy, links, technical previews and seven filters. The export comparison found identical metadata and sitemap bytes. The project rows stack on narrow screens, and the Start here list uses one column at 320px to keep its descriptions readable.

Checked nine browser widths from 320px to 1920px with a visible scrollbar and no horizontal overflow. The new Playwright check verifies each filter by keyboard, reset to All, and navigation from a filtered result. The scoped accessibility scan includes the index content. The original screenshot comparison found differences only in the desktop and mobile index captures, so those are the only baselines updated.

## About folio rollout

`/about` uses the homepage role tokens through a page-specific CSS Module. The introduction uses the display type and existing portrait. The personal story uses the folio serif, and work and leadership entries use ruled rows. The exported page retains the same body text, heading levels, image descriptions and links.

Checked at 320, 390, 560, 561, 768, 980, 981, 1440 and 1920px with no horizontal overflow on About. The résumé and email destinations are unchanged, and the page’s case-study link opens the index. The two About screenshot baselines are the only planned visual updates. The comparison against the original set passed on every other route.

Preflight passed with 16 unit tests, and the browser accessibility suite passed 9/9. Two full Windows visual comparisons passed 28/28. An intervening run reproduced the known 281-pixel Spontus image variance. Three focused Spontus retests passed against the same baseline. No other route’s baselines or comparison tolerances changed.

The About main region had no automated axe violations at the two tested widths. The full-page scan still flags shared header naming and footer contrast and target-size issues that also appear on the live About page. Screen reader output and physical touch were outside this check.

## P3 stabilization on Windows · 2026-12-19

The local production export passed `npm run preflight` (14 unit tests, 15 generated entries) and `npm run test:a11y` (8/8). Windows Chrome 159.0.8154.110 ran the visual suite with one worker, DPR 1, no retries, threshold 0.02 and maximum changed-pixel ratio 0.00002.

| Consecutive `npm run test:visual` runs | Passed | Duration |
| --- | --- | --- |
| 1 | 28/28 | 38.7s |
| 2 | 28/28 | 37.1s |
| 3 | 28/28 | 38.2s |

The original Windows review saw clock setup errors and full-page gallery timeouts. The helper now installs the clock before its pause target, requires successful image decoding and requests synchronous painting. Large desktop route captures have a longer comparison budget. The accessibility suite tabs through the menu in both directions, checks keyboard focus across project rows, includes visible inline targets and verifies the replay holds at reform and restarts.

The earlier Windows images showed lowercase branding and uppercase homepage labels. The working tree restored global styles and changed capitalization during stabilization. The new candidate set reflects those edits and retains the dark-teal menu contrast fix. Comparison also showed minor Operation Surf image rendering differences. Candidate generation was separate from the three comparisons. All 30 image hashes remained unchanged throughout the comparisons. The homepage was accepted after local review. The 30 Windows screenshots are the reference set for future comparisons.

## Homepage pilot · P3 (2026-12-19)

Scope: the homepage folio pilot after P1 and P2. P3 added automated accessibility and visual regression suites, a development-only design reference, documentation, and removed obsolete homepage code. No route other than the homepage was redesigned. The comparison baseline is the uncommitted pilot working tree before P3.

### Environment

Linux container, installed Google Chrome for Testing 158, Playwright 1.66, axe-core 4.14, Lighthouse 13.9. The build served the same variable Lexend Deca and JetBrains Mono fonts locally because Google Fonts was unreachable from that environment. The Linux baselines used for these checks were attached to the review and are not committed, because they only match that setup. Each platform creates its own approved set on first run (see [docs/browser-tests.md](docs/browser-tests.md)).

### Results

| Check | Result |
| --- | --- |
| Lint, typecheck, unit tests (14), static export (15 pages), assets, metadata, links, observability | Pass |
| Accessibility suite (8 tests) | Pass, after one fix: the menu's "Navigation" label and contact-link hover were teal at 4.36:1; now teal-dark |
| Visual suite (28 tests, all routes) | Pass. Five consecutive clean reruns. A reversible accent-token change failed 4 homepage tests, then passed clean |
| Pixel parity after removing ~950 CSS lines and 8 unused modules | Identical on all 11 routes at 1280 and 390 |
| Pixel parity after moving `--folio-*` to role tokens | Identical |
| Horizontal overflow at 320, 390, 768, 960, 1024, 1280, 1440 | None |
| Mobile Lighthouse on the export, 6 runs before and after | 99 performance, 100 accessibility, 96 best practices, 100 SEO both times. Best practices loses 4 points to the two `/_vercel` script 404s on a static host, which production serves |
| Simulated mobile LCP (median, Lighthouse default throttling) | 1.65 s before, 1.65 s after. CLS 0. Not comparable with the P2 DevTools measurements, which used applied throttling at DPR 2 |
| Homepage transfer (uncompressed static server) | CSS 108.5 KB → 94.3 KB; total 880 KB → 866 KB; images unchanged at 114 KB |

### Recruiter first screen (heuristic, not user research)

At 1280 × 720 the role line, Boeing and Booz Allen, both résumé links and all three projects are visible. The brand renders as lowercase "brian li" (accessible name "Brian Li / Systems Lab home"); the name never appears as visible heading text, so a scanning reader relies on the logo. At 390 and 320 the first project row is the only one above the fold. Contact links sit in the menu and footer, not the first screen.

### Content checks

- Homepage header, hero and footer link `Brian_Li_Portfolio_Resume.pdf`; About, case studies and debug log link `Brian_Li_Resume.pdf`, as intended for the pilot.
- The debug note matches the `keres-event-ordering` entry.
- The flagship's "417 local tests passed on the merged integration tree" refers to a historical KERES integration run, not this repository's tests, and has not been independently verified.
- Drift outside the homepage, reported and not changed: ReBalance still shows "$74 Arduino rehab prototype" and "~20 Hz Web Serial pipeline" (`src/content/case-studies.ts`) and "20 Hz" in the archive card and detail page; KERES shows "417 passing tests" without the "local" qualifier in `projects.ts` and `keres.ts`.

### Not tested this round

Screen reader output, 200%/400% zoom and text spacing, Windows High Contrast, touch on a real device, and timings under DevTools applied throttling on a physical machine. The audits ran in a cloud container, not on the machine that serves port 3000.

## Historical snapshot: pre-pilot audit fixes

### Comparison target

- Source visual truth:
  - `qa/reference-home-desktop.png`
  - `qa/reference-home-mobile.png`
  - `qa/reference-keres-desktop.png`
- Browser-rendered implementation:
  - `qa/03-home-consolidated-desktop.png`
  - `qa/07-home-final-mobile.png`
  - `qa/04-keres-summary-desktop.png`
  - `qa/06-keres-summary-mobile.png`
- Desktop viewport requested: 1280 × 720 CSS px; source and implementation captures: 1265 × 712 px.
- Mobile viewport requested: 390 × 844 CSS px; source and implementation captures: 375 × 812 px.
- Density normalization: source and implementation were captured by the same in-app browser surface at the same requested viewport; no resampling was required.
- State: homepage initial state, KERES initial state, and mobile navigation open state.

### Full-view comparison evidence

The original and revised desktop homepage, mobile homepage, and KERES entry were opened together in one comparison pass. The revised views retain the existing grid, typography, palette, borders, icon language, animation panels, and content hierarchy. Intentional differences are limited to the audited fixes: tighter hero spacing, removal of the duplicate metric strip, a non-floating mobile Contact action, shorter community copy, and the expanded KERES summary.

The primary homepage CTA now ends at approximately 700 CSS px in the 720 px desktop viewport and is fully visible. At the mobile breakpoint the document scroll width remains 375 px, the Contact CTA computes to `position: static`, and the proof cards remain inside the content width.

### Focused-region comparison evidence

- Hero: the headline and supporting copy retain their original wrapping and visual weight. Reduced vertical spacing brings both CTAs fully into view without shrinking the main typography or animation panel.
- Mobile hero: the fixed Contact control no longer obscures proof content. The first project proof card begins directly after the primary actions.
- KERES entry: contribution, team, constraints, and outcome use the existing two-column definition-list treatment on desktop and the existing one-column treatment on mobile.
- Mobile navigation: Shift+Tab from Close wraps to LinkedIn; Escape closes the menu and restores focus to Menu.

### Required fidelity surfaces

- Fonts and typography: existing Lexend Deca and JetBrains Mono variables, sizes, weights, letter spacing, and headline wrapping are preserved. New KERES labels and values reuse the existing monospace definition-list styles. No truncation was observed.
- Spacing and layout rhythm: the hero top and inter-element spacing are intentionally tighter; its two-column proportions and major alignments are unchanged. Mobile content remains within the viewport.
- Colors and visual tokens: no palette or token changes. Existing paper, ink, teal, line, focus, and CTA colors are preserved.
- Image quality and asset fidelity: all existing images, diagrams, icons, and animation surfaces are unchanged. No placeholder or synthetic replacement asset was introduced.
- Copy and content: redundant homepage metrics and two repetitive community paragraphs were removed. KERES gained a concise, factual summary derived from claims already present in the case study.

### Interaction and runtime checks

- Primary `View KERES` CTA navigated successfully to `/case-studies/keres`.
- Hero slide selection changed the selected control and caption.
- Mobile menu focus wrapping and Escape dismissal passed.
- The browser console contained no warnings or errors during the checked flow.
- Reduced-motion code now stops automatic hero-slide advancement and labels the control state as manual. The existing CSS disables decorative animation and transition effects.

### Findings

No actionable P0, P1, or P2 visual or interaction differences remain within the implemented scope.

### Comparison history

1. Baseline: desktop primary actions were clipped by the first viewport; the fixed mobile Contact control obscured the proof strip; metrics and community positioning were repetitive; KERES exposed only status and language.
2. First fix pass: tightened desktop hero spacing and made Contact static on mobile. Post-fix captures confirmed a fully visible desktop CTA, no mobile obstruction, and no horizontal overflow.
3. Second fix pass: removed the duplicate hero metric strip, shortened the community copy, and added the KERES contribution/team/constraints/outcome summary. Post-fix captures confirmed cleaner hierarchy on desktop and mobile.
4. Accessibility pass: added focus trapping, Escape dismissal with focus restoration, and reduced-motion-aware slide timing. Browser interaction checks passed.

### Open questions

- An employer-approved, sanitized KERES artifact would strengthen direct evidence, but none exists in the repository. No artifact was invented or reconstructed.
- A dedicated assistive-technology pass with a screen reader remains valuable beyond browser and DOM checks.

### Follow-up polish

- P3: consider adding body scroll locking while the mobile navigation is open.
- P3: add a sanitized KERES replay, configuration, or test artifact if an approved source becomes available.

### Implementation checklist

- [x] Desktop CTA fully visible at the audited laptop viewport.
- [x] Mobile Contact no longer obscures content.
- [x] Mobile proof content stays within the viewport.
- [x] Repeated homepage content consolidated.
- [x] KERES entry summary added.
- [x] Reduced-motion autoplay behavior fixed.
- [x] Mobile navigation keyboard loop and Escape behavior verified.
- [x] Lint, typecheck, tests, production build, asset, metadata, link, and observability checks passed.

final result: passed
