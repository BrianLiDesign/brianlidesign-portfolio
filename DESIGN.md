# Portfolio design

## Homepage hierarchy

Give readers a quick path from Brian’s engineering focus to evidence. The desktop introduction pairs the portrait, headline, and actions with the Selected projects index. Keep **Case studies** the filled primary action, **Download resume** quiet, and **View KERES replay** an underlined jump link. Use linked project rows with a short proof point and a small artifact. The KERES flagship then pairs the engineering question, role, and scope with the replay. The personal story, How I Work, and Debug Log teaser follow. [Homepage](src/app/page.tsx) · [Folio styles](src/styles/portfolio.css)

## Case-study reading rhythm

- On the index, lead with discipline filters and the **Start here** reading order. Keep each ruled project row a single link named for the project and **View case study**, with role and evidence beside the technical preview. Let filters and tags wrap. [Index component](src/components/sections/case-study-grid.tsx) · [Index styles](src/components/sections/case-study-grid.module.css)
- In detail folios, lead with the thesis, contribution, and hero evidence. Pace the rest with thin rules, generous section gaps, short intros, and captioned artifacts. Use diagrams, code, or interactive controls where they illustrate a decision or result. KERES follows the same visual rhythm in its own layout. [Shared detail](src/components/sections/case-study-detail.tsx) · [Detail styles](src/components/sections/case-study-detail.module.css) · [KERES folio](src/components/keres/keres-case-study.tsx)

## Shared styles and narrow layouts

- Use paper and ink, `--color-copy` for reading text, `--color-accent` for dark-teal labels and actions on paper, and `--rule` for dividers. Use Lexend Deca for headings, system sans for body copy, JetBrains Mono for short labels, and Georgia for the personal story and detail theses. Use `--space-gutter` for the 1180px folio measure and `--space-section`, `--space-gap`, and `--space-unit` for spacing. Scope page-specific styling to the page. [Tokens](src/styles/tokens.css)
- Reuse the sticky BL header, mobile menu, and footer sitemap. Keep the skip link and visible focus cues, with room for focused controls and anchor targets below the sticky header. Use `ButtonLink` for navigation styled as a button, `ProjectRow` for homepage project links, and `CaseStudyTag` for project metadata. [Global styles](src/styles/globals.css) · [Header](src/components/site/site-header.tsx) · [Footer](src/components/site/site-footer.tsx) · [Shared UI](src/components/ui)
- At 980px and below, the header switches to Email and Menu, the footer stacks, and detail heroes become single-column. At 560px and below, index rows and shared detail facts stack, and the menu panel can scroll. The home intro and personal story stack at 960px and below, and home project summaries span their row at 600px and below. Keep the reading order intact as columns collapse.

## Review future UI changes

- [ ] Review the rendered page at **1280 × 720** and **390 × 844**. Use **320 × 568** for short-screen navigation and interactive case-study states. Check long-label wrapping, horizontal overflow, and keyboard focus visibility below the header.
- [ ] Exercise affected controls. Check mobile menu Tab order and Escape focus return, filter results and focus, Flip That Digit’s arrow-key preview and Enter navigation, and KERES replay controls with reduced motion enabled and disabled.
- [ ] Run the relevant browser checks. Inspect the visual diff before updating a screenshot baseline and update it only when the changes are intended. [Browser test commands and review procedure](docs/browser-tests.md)

## Open decisions

- Whether to align the homepage’s 600px and 960px layout thresholds with the 560px and 980px thresholds used elsewhere. [Breakpoint proposal](docs/adr/0003-compiled-breakpoints.md)
