# Use Base UI for behavior primitives

Status: Proposed. Not implemented as of 2026-12-19: `@base-ui/react` is not installed, and the mobile nav keeps its own focus handling.

The mobile nav, case-study filters, and ReBalance slider need focus management and keyboard state. Radix UI would supply that too. Base UI is the unstyled library maintained by the Radix, Floating UI, and Material UI teams, and Dialog, Toggle Group, and Slider match those three interactions. The behavior ticket installs `@base-ui/react` and styles the parts with CSS Modules. The first design-system build does not add the dependency.

## Considered options

Radix UI primitives. Base UI covers the same three behaviors in one current package, and its docs style the parts with CSS Modules.

## Consequences

The mobile panel is a Dialog. A drag-to-dismiss drawer is a different component, and this menu does not need one. That ticket also applies Base UI's portal setup: `isolation: isolate` on the app root, plus the documented iOS backdrop styles. The filter group stays single-select. The slider keeps the notebook track and thumb.
