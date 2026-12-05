# SynapseHub UI/UX and motion standards

**Baseline:** 2026-12-04  
**Applies to:** portfolio and challenge collection, Company Platform, WorkNiche, Vocal Separator, and all 27 company-product frontends.  
**Purpose:** improve task clarity, accessibility, interaction feedback, consistency and performance without erasing product identities.

## 1. Product-design method

Use a continuous, evidence-led design-thinking loop rather than a one-pass redesign:

1. **Empathize:** identify the primary user roles, context, assistive-technology needs, device constraints and high-frequency tasks. Observe existing workflows and support issues.
2. **Define:** state the user problem and the outcome in a testable problem statement. Map the current journey, friction points and failure recovery.
3. **Ideate:** explore more than one solution. Prefer the smallest useful change that prevents an error or clarifies the next action.
4. **Prototype:** test the interaction and information hierarchy with the smallest working implementation. Keep the existing product brand and domain model.
5. **Test:** run realistic journeys at mobile and desktop widths, with keyboard-only navigation, reduced motion and automated accessibility checks. Record outcomes and iterate.

The Stanford d.school describes Empathize, Define, Ideate, Prototype and Test as five modes, while noting that design work can start at different points rather than following a rigid linear process. See the [Design Thinking Bootleg](https://dschool.stanford.edu/tools/design-thinking-bootleg) and [Stanford design-thinking overview](https://web.stanford.edu/class/me113/d_thinking.html). The Bootleg itself is licensed CC BY-NC-SA 4.0; use it for inspiration and attribution, not as copied commercial content.

### Product heuristics

Use the following as a review checklist:
- Make system status visible: loading, success, failure, empty and offline states.
- Use domain language users already understand; explain technical terms at the point of use.
- Preserve user control: cancel, undo, clear filters, recover from errors and confirm destructive actions.
- Prevent errors with constraints and clear instructions before submission.
- Prefer recognition to recall: show labels, defaults, recent context and available actions.
- Keep visual hierarchy focused on the task; secondary actions should not compete with the primary action.
- Maintain consistent navigation and interaction patterns within each product.
- Do not infer safety, security, AI certainty or data completeness from decorative status colours or animations.

These principles are consistent with Nielsen Norman Group's [10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/).

## 2. Shared design-system implementation

`companies/shared/design-system.css` is the shared baseline for company products. It provides:
- a consistent visible focus outline for interactive controls;
- short transitions for colour, borders, opacity, shadows and transform;
- a modest pressed-state response for enabled buttons;
- an initial app-entry motion cue and an opt-in `.sh-motion-enter` utility;
- a `prefers-reduced-motion: reduce` override.

This stylesheet intentionally does **not** prescribe every product's colours, typography, spacing scale, navigation, card layout or data visualisation. Product-specific theme tokens remain authoritative. Company Platform, WorkNiche and Vocal Separator use local copies because their build roots are intentionally isolated; their shared interaction rules must be kept in sync with the canonical stylesheet.

## 3. Open-source and free UI libraries

Prefer these libraries where they fit the app's framework and interaction complexity. Review the exact npm package, version, transitive dependencies, licence file and notices before adding it to a product.

| Library / resource | Appropriate use | Licence / cost note | Adoption guidance |
|---|---|---|---|
| [Radix Primitives](https://www.radix-ui.com/primitives) | Dialogs, menus, popovers, selects, tabs and other complex controls | MIT | Preferred low-level React primitives when keyboard behaviour and ARIA semantics are non-trivial. |
| [shadcn/ui](https://ui.shadcn.com/) | Copyable component source and design-system patterns | MIT | Treat as source code to adapt; it is not a black-box runtime component library. Preserve attribution/licence headers where present. |
| [Motion for React](https://motion.dev/) | Meaningful page/section transitions, layout changes, gestures and feedback | Core library MIT; Motion+ examples/tools are paid | Use `motion` with `motion/react`; adopt per app where animation complexity warrants the dependency. Do not require Motion+ assets. |
| [Lucide](https://lucide.dev/) | Consistent line icons | ISC | Prefer the existing package where already installed; use text labels for ambiguous actions. |
| [Tabler Icons](https://tabler.io/icons) | Broad icon coverage in a consistent 24px grid | MIT | Alternative icon set; do not mix several visual icon styles on one screen without a reason. |
| [Tailwind CSS](https://tailwindcss.com/) | Utility styling and responsive composition | MIT | Already present in several apps; keep component-level tokens and avoid an uncontrolled second styling system. |
| [Storybook accessibility addon](https://storybook.js.org/addons/@storybook/addon-a11y) | Component-level accessibility review in development | Verify the exact package's current licence and dependency tree | Useful for component work; does not replace browser journeys or manual assistive-technology testing. |

The project should avoid installing every library into every frontend. These applications have independent dependency graphs and build pipelines. Reuse installed libraries first; new dependencies require a task they solve, bundle impact, licence review and a clean-install test.

Official licence references: [Radix MIT licence](https://github.com/radix-ui/primitives/blob/main/LICENSE), [shadcn/ui MIT licence](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md), [Motion MIT licence](https://github.com/motiondivision/motion), [Tabler MIT licence](https://github.com/tabler/tabler-icons/blob/main/LICENSE), and [Lucide repository](https://github.com/lucide-icons/lucide).

## 4. Motion and interaction rules

Motion is feedback, not decoration. Apply these defaults:
- Use roughly 120–220ms for small control feedback and 180–260ms for simple entrance/exit transitions. Longer movement needs a clear comprehension benefit.
- Animate opacity and transform before layout-affecting properties. Avoid animating large blur, box-shadow, dimensions or full-screen parallax continuously.
- Keep actions immediate. A transition must not delay form submission, navigation, keyboard activation or critical status announcements.
- Respect `prefers-reduced-motion`. For reduced motion, remove non-essential movement and smooth scrolling; retain visible state changes through colour, border, text or icon.
- Never communicate progress, risk, validity, severity or success through movement or colour alone.
- Do not auto-play decorative motion, continuously pulse status indicators, or animate a large area while users are reading.
- Keep interactive hover affordances subtle, and do not make a static information card look clickable unless it is actionable.

## 5. Accessibility and responsive acceptance

Target WCAG 2.2 AA unless a product has a documented reason to exceed it:
- Text contrast: 4.5:1 for normal text and 3:1 for large text.
- Non-text UI boundaries and meaningful graphics: 3:1 where required.
- All functionality is keyboard operable; focus is visible, logical and not obscured.
- Dialogs manage initial focus, focus containment, Escape behaviour and focus return.
- Form inputs have programmatic labels; errors are associated with the input and explained in text.
- Reflow works at 320 CSS pixels without losing information or requiring two-dimensional scrolling, except for genuinely two-dimensional content.
- WCAG 2.2 AA's Target Size (Minimum) is 24×24 CSS pixels with defined exceptions. Use 44×44 as the preferred touch-friendly target where layout permits.
- Every animation has a reduced-motion equivalent or is removed.

Check [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [WAI Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/) and [Reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow).

## 6. Performance and measurement

Measure the actual rendered products, not the size of a demo animation. Track Core Web Vitals at the 75th percentile for mobile and desktop:
- LCP: 2.5 seconds or less.
- INP: 200 milliseconds or less.
- CLS: 0.1 or less.

Use [web.dev Core Web Vitals](https://web.dev/articles/vitals) for the current definitions and measurement guidance. Prefer route-level code splitting, tree-shaken icon imports, responsive images, reserved media dimensions, low-cost CSS transitions and lazy-loading of non-critical content. Motion must not delay input or cause layout shifts.

## 7. Required review evidence per product

For each product, maintain a concise evidence record:
- named critical journey(s) and roles;
- viewport coverage (minimum: 320px mobile, 768px tablet and 1280px desktop);
- keyboard-only journey and focus-return checks for dialogs/menus;
- reduced-motion run;
- automated axe results and the exact exclusions with rationale;
- screenshot changes reviewed against the last accepted baseline;
- LCP/INP/CLS measurement or an explicit measurement limitation;
- unresolved findings with severity, confidence, owner, reason and revisit date.

A passing static scan or axe test is not proof of screen-reader quality. Manually check representative flows with at least one screen reader and keyboard-only input before closing the repository-wide phase.

## 8. Change policy

- Improve one shared foundation at a time and keep product-specific differences intentional.
- No colour-only meaning, fake data, inflated metrics, invented status or unsupported testimonials.
- No new library without a package/licence review and bundle-size consideration.
- No new Northstar capability until the existing roadmap and release acceptance gates are met.
- No phase is complete because its report was regenerated; it closes only with passing tests and auditable evidence.
