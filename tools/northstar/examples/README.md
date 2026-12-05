# Accessible consumer component examples

These examples are a dependency-light reference for the semantic and state contracts
expected from Northstar-generated or copied React components. They are intentionally
not a UI framework and do not prescribe visual branding.

`component-patterns.tsx` contains examples for:

- **Forms:** associated labels, native validation, autocomplete, disabled submit state,
  helper text and a status announcement.
- **Navigation:** named landmark and `aria-current` for the active destination.
- **Tables:** caption, column/row headers, and a meaningful empty state.
- **Dialogs:** native dialog semantics, accessible title and description.
- **Feedback:** polite status and assertive error announcements.
- **Data states:** loading, error, empty and populated states, with `aria-busy`.

`component-patterns.css` provides a responsive grid, keyboard focus-visible styling,
scrollable table containment and reduced-motion overrides. Consumers should adapt the
tokens and styling to their own design system while preserving the semantic contracts.

The examples are type-checked by `vendor-components.test.mjs` in a clean TypeScript
program using the repository's React type declarations.
