# Browser tests

Two Playwright suites check the rendered static export: visual regression and accessibility. They run locally against `out/`, served by [scripts/serve-out.mjs](../scripts/serve-out.mjs) the way the production host serves it. They are not part of `npm run preflight` or CI, because screenshots depend on the operating system's font rendering.

```bash
npm run build          # both suites test out/
npm run test:a11y      # accessibility checks
npm run test:visual    # compare against approved screenshots
npm run test:browser   # both
```

Failures write diffs, traces and a report to `test-results/` and `playwright-report/` (both git-ignored). Open the report with `npx playwright show-report`.

## Environment

| Setting | Value |
| --- | --- |
| Runner | `@playwright/test` (see package.json) |
| Browser | Installed Google Chrome (`channel: "chrome"`). No Playwright browser download is needed. Override with `PW_CHANNEL=msedge` or another installed channel. |
| Viewports | Laptop 1280 × 720, mobile 390 × 844, short 320 × 568 |
| Device pixel ratio | 1 |
| Color scheme, locale, time zone | light, en-US, America/Los_Angeles |
| Server | `node scripts/serve-out.mjs 4321` (set `PW_PORT` to change) |

Approved baselines live in `tests/browser/__screenshots__/<platform>/`. Playwright picks the folder from `process.platform`, so Linux, macOS and Windows each keep their own set. The first run on a new platform has no baselines and reports each capture as missing: run `npm run test:visual:update`, review every PNG it writes, and commit the set. The repository includes 30 Windows baselines in the win32 folder.

## Visual regression

`tests/browser/visual.pw.ts` captures:

- Homepage: laptop first screen and full page, mobile first screen and full page, the 320 × 568 replay view reached through **View replay**
- States: the debug note, the open mobile menu, and the manual replay (reduced motion, intercept phase selected)
- Smoke coverage of every other route: laptop full page and mobile first screen, including the 404 page

Each capture is made in a repeatable state. Timers are frozen before the page loads, so the KERES replay and interval-driven demos can't advance. CSS animations are disabled. Fonts and images finish loading first, and lazy images are switched to eager. The Vercel analytics scripts are stubbed because the static server has no `/_vercel` routes. The production build is used, so the development `N` badge never appears.

**Tolerance:** a pixel counts as changed above a 0.02 color difference (`threshold`), and a capture fails when more than 0.002% of its pixels change (`maxDiffPixelRatio: 0.00002`). A pass can include small differences. The looser defaults (0.2 / 0.05%) missed a real accent-color change, so don't relax these without re-running the failure check below.

The test clock starts one minute before its pause target to allow for browser startup latency. Each image must decode successfully before capture. Before full-page comparisons, the suite brings offscreen photos into view, captures a viewport frame to force painting, then restores the original scroll position. Full-page laptop checks outside the homepage allow 30 seconds for screenshot comparison within a 60-second test budget. If a capture fails, inspect the trace and diff before changing the expected image.

**Updating baselines:** only after looking at the diff.

1. Run `npm run test:visual` and open the report. Each failure shows expected, actual and diff images.
2. If every change is intended, run `npm run test:visual:update`, or `npx playwright test --project=visual -g "<test name>" --update-snapshots` for one test.
3. Commit the changed PNGs with the change that caused them, and say why in the commit message.

**Failure check:** to confirm the suite still detects changes, edit one token in a throwaway copy (for example `--color-accent` in `src/styles/tokens.css`), build, run `npm run test:visual`, and expect failures. Revert, rebuild, and confirm a clean run. The last check (2026-12-19) changed the accent from `#00646b` to `#0a5c62`: four homepage tests failed, and the clean rerun passed all 28.

## Accessibility

`tests/browser/a11y.pw.ts` runs axe-core with the WCAG 2.0, 2.1 and 2.2 A/AA rule tags, and scripts the interactions axe can't see:

| Check | Automated |
| --- | --- |
| Axe scan: desktop, 320px, open menu, reduced-motion replay | Yes |
| No horizontal scroll at 320px | Yes |
| Menu opens with Enter, each Tab and Shift+Tab reaches the expected link and wraps, Escape restores focus | Yes |
| Skip link is the first tab stop and moves focus to main content | Yes |
| At 320 × 568, email, Case studies, and the portfolio résumé are visible, and the project link opens the index | Yes |
| At 320 × 568, the case-study index passes a scoped axe scan and keyboard filtering keeps the correct results, focus and detail links | Yes |
| Keyboard focus indicator on each project row, View replay and the debug link | Yes |
| Interactive targets at least 24 × 24 px (WCAG 2.5.8) at 1280 and 320 | Yes |
| Reduced motion: replay is manual, phases select by keyboard, Reset returns to formation and announces it | Yes |
| View replay reaches reform, holds at phase six and restarts from formation with Space on Play | Yes |

Failures print each rule, its impact, a help link, and up to five failing elements.

The suite waits for load-in fades to finish before scanning, because measuring mid-fade reports false contrast failures.

**Not automated (manual review):** screen reader output and reading order, 200% and 400% zoom and text spacing, Windows High Contrast, touch behavior on a real device, the quality of alternative text, and whether the copy itself is clear. Automated checks find only a subset of WCAG failures.

### Visible-label audit closeout

- The interior home link now includes the visible **BL** mark. [Commit `16d9435`](https://github.com/BrianLiDesign/brianlidesign-portfolio/commit/16d9435cae9c9ecd5c38002ddbd9c6288ae1c06d)
- The 404 home link now includes the visible **BL** mark. [Commit `f831f84`](https://github.com/BrianLiDesign/brianlidesign-portfolio/commit/f831f84d4faa6d6dafa844b30013a463cf366764)
- All six Case Studies card links use the project title followed by **View case study**. [Commit `a8413bb`](https://github.com/BrianLiDesign/brianlidesign-portfolio/commit/a8413bb86d978963f3412434497588d1a7d36452)

| Live Chrome check | Result |
| --- | --- |
| Desktop, 1280 × 720 | Both home links exposed **BL** and opened `/` with Tab and Enter. All six cards exposed the expected names and opened the correct case studies with Enter. |
| Emulated mobile, 390 × 844 | Both home links exposed **BL** and opened `/` by touch tap. All six cards exposed the expected names and opened the correct case studies by tap. |

The live follow-up audit covered all 11 sitemap pages and the 404 page at both widths. All seven Case Studies filters passed, and visible labels matched accessible names as the mobile menu, Debug Log disclosures, KERES controls, animation controls, and 404 diagnostic changed state. The decorative KERES sketch was left as is. [Live sitemap](https://brianlidesign.vercel.app/sitemap.xml), [Case Studies](https://brianlidesign.vercel.app/case-studies), [404 page](https://brianlidesign.vercel.app/missing-page)
