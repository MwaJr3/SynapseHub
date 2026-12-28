# Interaction Design System

**Portfolio & Project Case Studies — Mwangala**

This document defines the interaction and motion language of the portfolio site:
the motion primitives in use, the patterns they implement, the rules that keep
motion honest (accessible, non-blocking, decorative-only), and how they compose
across the app. It is the design-system companion to
[`README.md`](../README.md) (which covers content, tokens and deployment) and
[`PRD.md`](PRD.md) (which defines the goals this system serves).

---

## 1. Philosophy

Motion here is **compositional polish, never a mechanism**. It does three
things and stops there:

1. **Confirm** that something happened (pulse, status text).
2. **Reveals** new content in a composed sequence (stagger, shared-element
   morph) so the page feels assembled rather than dropped in.
3. **Draws the eye** to the right affordance (spotlight, magnetic pull,
   kinetic hero) without ever moving it or changing what it does.

Motion never carries information, never traps focus, and never changes hit
area, keyboard behaviour, meaning or timing of an action. A visitor who turns
motion off loses no functionality and no information.

---

## 2. Guardrails (non-negotiable)

These apply to every motion primitive in the codebase.

- **Decorative-only.** Motion never changes semantics. The accessible element
  inside a motion wrapper is a real `<a>`, `<button>`, `<li>` — the wrapper is
  an inert visual surface. Tests pin this (see `motion.test.tsx`).
- **Respect `prefers-reduced-motion`.** The app root wraps the shell in
  `MotionConfig reducedMotion="user"` (`src/App.tsx`). Every transition —
  springs, keyframes, shared-element morphs — collapses to its final state for
  visitors who prefer reduced motion. Nothing is hidden from them.
- **Pointer-tracking skips non-mouse pointers.** Magnetic and spotlight effects
  read pointer coordinates but only activate for mouse/trackpad; touch and
  keyboard focus never trigger a following animation.
- **Dormant until interaction.** Effects that track the pointer (spotlight,
  magnetic) sit at `opacity-0` until a mouse is present, so they never animate
  on their own.
- **Never block the task.** No motion delays a click, a navigation, a copy
  write or a form submit. A pulse fires *after* the operation succeeds.
- **Honesty.** Success states (copy confirmation, form send/draft) are shown
  only after the underlying action resolves. A "success" animation never
  precedes the result.

---

## 3. Primitives

### 3.1 `Magnetic` / `MagneticCTA` — `src/components/motion/`

**Pattern:** *magnetic affordance.* A primary CTA gently drifts toward the
pointer as it approaches, and eases back when released — a small pull that makes
the primary action feel reachable, not static.

- Bounds the pull so the control never leaves its hit area.
- Wraps the real control: internal routes render as real `<a>`, external
  links get `target="_blank" rel="noopener noreferrer"`, and an unconfigured
  destination renders a non-interactive span (no dead link).
- **Composition:** used by the hero CTAs and section actions.

### 3.2 `Spotlight` — `src/components/motion/Spotlight.tsx`

**Pattern:** *reactive border glow.* A card's border glows where the pointer
rests, giving a soft "spotlight" that travels across the card surface.

- Decorative: `aria-hidden`, no role, not in the accessibility tree.
- Dormant (opacity 0) until a mouse pointer is over the card.
- **Composition:** overlay inside `ProjectCard` on the project grid and case
  studies.

### 3.3 `KineticHero` — `src/components/motion/KineticHero.tsx`

**Pattern:** *kinetic, gently floating hero diagram.* The hero's technical
diagram floats with a slow, restrained motion and its elements assemble in
sequence, signalling a living, technical first impression.

- Decorative; the hero content (heading, CTAs) sits outside the kinetic
  wrapper and is fully readable immediately.
- **Composition:** homepage hero.

### 3.4 `FlipGrid` / `FlipCard` — `src/components/motion/`

**Pattern:** *FLIP — First, Last, Invert, Play.* When the project list changes
(filter, search, sort), each card records its position before the change
("First"), reads its new position after it ("Last"), inverts the visual
difference and plays it back to zero. Cards glide to their new positions
instead of popping in/out, so the grid reads as one continuous surface.

- Cards are added/removed with `AnimatePresence` + `popLayout`, so leaving
  cards fade while remaining cards fill the gap smoothly.
- The accessible link contract is preserved inside every flipping card.
- **Composition:** `ProjectsPage` grid.

### 3.5 Shared-element morph — `src/components/project/ProjectVisual.tsx`

**Pattern:** *shared-element transition.* The project preview artwork that lives
in a card is the same element rendered on the case-study page. On navigation
the artwork morphs in place (via `layoutId`) from the card position to its
full-size position on the detail page, instead of unmounting and re-mounting.

- `App.tsx` wraps `<main><Routes>` in `<LayoutGroup>` so `layoutId` values
  animate across the route boundary.
- A `shared` prop opts a visual into the morph; standalone visuals do not.

### 3.6 `CopyEmailButton` / `CopyButton` — `src/components/motion/`

**Pattern:** *confirm-with-crossfade.* Copying the contact email triggers a
crossfade between the "copy" and "check" icons with a subtle scale and a short
blur, confirming the write.

- Success is announced in a `role="status"` live region **after** the clipboard
  write resolves; failure is reported honestly.
- The icon crossfade is decorative; the accessible label never changes.

### 3.7 `PulseToConfirm` — `src/components/motion/PulseToConfirm.tsx`

**Pattern:** *pulse-to-confirm.* Wraps a control and plays a single, restrained
confirmation pulse — a scale 1 → 1.035 → 1 with a brief accent glow, ~300 ms —
**the moment `trigger` becomes true**. It is a confirmation, so it only fires
after the operation has actually succeeded.

- The wrapper is an inert motion `<span>`; the real control inside keeps its
  role, focus and keyboard behaviour.
- **Composition:** the contact form's submit button, pulsed on successful
  send or saved draft.

### 3.8 `StaggerReveal` / `StaggerItem` — `src/components/motion/StaggerReveal.tsx`

**Pattern:** *staggered reveal.* Wraps a group of children and reveals them in
sequence as the container enters the viewport — a short stagger (60 ms between
items) with a gentle fade-up. Lists, grids and section content feel composed
instead of appearing as a block.

- Defensive: when `IntersectionObserver` is unavailable (non-browser render,
  jsdom), the group reveals immediately, so content is never stuck invisible.
- **Composition:** homepage technical-focus grid, engineering-process grid,
  featured-projects grid.

---

## 4. Composition map

| Where | Motion in play |
| --- | --- |
| Header | elastic floating dock |
| Home hero | kinetic hero + magnetic CTAs |
| Featured projects (home) | staggered reveal |
| Technical focus (home) | staggered reveal + spotlight on cards |
| Engineering approach (home) | staggered reveal |
| Contact | pulse-to-confirm on submit; magnetic copy-email button |
| Projects grid | FLIP grid + spotlight on cards |
| Case-study page | shared-element morph of the project visual |

---

## 5. Reduced-motion behaviour

`MotionConfig reducedMotion="user"` (root) resolves the `user` setting against
`prefers-reduced-motion`. Under it:

- Scale, translate, blur and shared-element morphs resolve instantly to their
  end state — content is present and readable with zero animation.
- Reveal effects skip the hidden-then-visible sequence and render directly.
- Confirmation pulses reduce to a static state change (no motion), with the
  status text still appearing.

No content is ever gated behind motion becoming visible.

---

## 6. Implementation notes

- **Library:** `motion` (`motion/react`), the React-idiomatic distribution of
  the same engine behind Framer Motion. CSS-only transitions are used elsewhere
  (theme, focus) where a stylesheet is clearer than a JS animation.
- **Placement:** every primitive lives under `src/components/motion/` and is a
  thin, reusable, tested component; pages consume the primitives, never the
  animation API directly.
- **Icons:** all iconography uses [`lucide-react`](https://lucide.dev) (see
  `src/components/ui/Icon.tsx`), a single consistent, stroke-based set.
- **Theme default:** the site defaults to **dark** (see
  `src/lib/theme.ts`), a deliberate choice for a developer/technical
  portfolio; users can switch to light, system or hybrid at any time.
- **Testing:** `src/components/motion/motion.test.tsx` pins the contract for
  every primitive — routing rules for magnetic CTAs, honest copy feedback,
  decorative surfaces staying out of the accessibility tree, the FLIP card's
  link contract, and the new confirmation/reveal primitives.
