# Compile named breakpoints with PostCSS

Status: Proposed. Not implemented as of 2026-12-19: no PostCSS config or `postcss-custom-media` dependency exists. The homepage pilot in `portfolio.css` still uses 480, 600 and 960px queries; aligning them with 560/980 changes layout at those widths and is a design decision for the site-wide rollout.

`--bp-md` (560px) and `--bp-lg` (980px) are the only layout widths. `var()` is invalid inside `@media`, and native `@custom-media` is not Baseline, so a browser that ignores it would drop the layout. The source defines those two names as `@custom-media` rules. `postcss-custom-media` compiles them into ordinary media queries, and `@csstools/postcss-global-data` loads the definition into every CSS Module.

## Considered options

Repeated `560px` and `980px` literals. Native `@custom-media` shipped to the browser.

## Consequences

The build gains those two dev dependencies and a PostCSS config. Shipped CSS contains normal `@media` rules. The definition file holds both the max-width and min-width directions, so a rule can start at `--bp-lg` without repeating the pixel value in a component.
