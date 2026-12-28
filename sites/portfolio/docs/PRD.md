# Product Requirements Document

**Portfolio Evolution & Engineering Master Prompt — Delivery**
**Product:** Mwangala — Portfolio & Project Case Studies
**Scope:** Interaction/motion system, real portrait imagery, deployment config, dark default, Lucide iconography
**Status:** Delivered on branch `arena/978f8e0e-synapsehub` (PR #207, base `Dev`)

---

## 1. Purpose

Evolve the existing portfolio site — without rebuilding it from scratch — to
present a high-craft, technically credible experience that honours the
**Application Evolution, Modernization & Engineering Master Prompt**: a
governing operating methodology for evolving an existing application across
product, engineering and quality, with an interaction-design system, a
documentation knowledge base, and a structured delivery report.

The goal is **incremental modernization**: preserve all existing functionality
and content, add a coherent motion language, real imagery, and deployment
readiness, and document the result honestly.

## 2. Background

The site was already a working, tested, accessible portfolio (React 19,
React Router, Tailwind v4, Vite, TypeScript). It used hand-drawn SVG project
previews, a hybrid theme default, a hand-drawn icon set, and had no
deployment configuration committed. A reconciliation against the master prompt
identified gaps in three areas:

1. **Interaction design** — motion existed but only partially implemented the
   required high-craft patterns (pulse-to-confirm, staggered reveals, icon
   crossfade, shared-element morph were partial).
2. **Documentation** — no `PRD.md`, no `INTERACTION_DESIGN.md`, no
   `ARCHITECTURE.md`/`TEST_PLAN.md`, no structured delivery report.
3. **Craft defaults** — iconography was a hand-drawn set; theme defaulted to
   `hybrid` rather than a clean developer-portfolio dark.

## 3. Goals

| # | Goal | Success measure |
| --- | --- | --- |
| G1 | Add a coherent, tested motion/interaction system | All motion primitives implemented, accessible, reduced-motion-safe; `motion.test.tsx` green |
| G2 | Implement the literal master-prompt patterns (not just partial) | pulse-to-confirm on submit, staggered reveals on sections, subtle-blur icon crossfade, shared-element morph |
| G3 | Ship real, honest imagery | Owner-supplied portraits used as-is with honest alt text; no fabricated clients/metrics |
| G4 | Provide config-only deployment readiness | `vercel.json` + verified build; **no deployment performed** |
| G5 | Modernize iconography to a consistent set | `lucide-react` adopted via the unchanged `Icon` API; zero call-site churn |
| G6 | Set a deliberate dark default | Theme defaults to `dark`; tests updated; user switchable |
| G7 | Document the delivery | `PRD.md`, `INTERACTION_DESIGN.md`, delivery report committed |

## 4. Non-goals

- **No rebuild.** Existing functionality, content, routing and the content
  registry are preserved unchanged.
- **No new backend, CMS, auth or analytics.** The contact form remains a
  client-side `mailto:`/link fallback; no backend is introduced.
- **No actual deployment.** Config-only Vercel; the user deploys when ready.
- **No fabricated content.** No invented clients, metrics, employment or
  qualifications. Empty profile fields stay empty with explicit "not
  configured" states.
- **No likeness alteration** of owner-supplied portraits.
- **No unrelated refactors** or dependency churn beyond the sanctioned Lucide
  addition and the required `motion` runtime.

## 5. Scope

### 5.1 Interaction/motion system (delivered)

- **Magnetic CTAs** (`Magnetic`, `MagneticCTA`) — pointer-pull on primary
  actions; preserves link routing rules.
- **Spotlight** card border glow — decorative, pointer-tracking, dormant until
  mouse.
- **KineticHero** — restrained floating, assembling hero diagram.
- **FLIP project grid** (`FlipGrid`, `FlipCard`) — cards glide to new
  positions on filter/search/sort via `AnimatePresence` + `popLayout`.
- **Shared-element morph** — project visual morphs card → case-study via
  `layoutId` under `LayoutGroup`.
- **Magnetic copy-email button** with **subtle-blur icon crossfade** (delivered
  — blur keyframe added to the copy/check swap).
- **Pulse-to-confirm** (`PulseToConfirm`) — restrained success pulse on the
  contact submit button, firing only after send/draft succeeds (delivered —
  deepened from copy-only to the form).
- **Staggered reveals** (`StaggerReveal`/`StaggerItem`) — section grids reveal
  in sequence on scroll (delivered — applied to technical-focus,
  engineering-process and featured-projects grids; jsdom-safe).
- **Elastic floating dock** header; `MotionConfig reducedMotion="user"` at the
  root.

### 5.2 Imagery (delivered)

- 17 owner-supplied uploads classified (3 portrait-orientation) and copied to
  `public/portraits/*.jpg` with correct Content-Type (uploads were actually
  JPEGs despite a `.png` extension).
- About-page portrait and gallery use these assets with honest alt text.

### 5.3 Iconography (delivered)

- Replaced the hand-drawn icon set with **`lucide-react@1.96.0`** via a
  rewritten `src/components/ui/Icon.tsx`. The `IconName` union and `IconProps`
  API are unchanged, so all ~23 call sites compile untouched.
- Brand glyphs were removed from Lucide core and `@lucide/brands` does not
  exist, so `github` → `Code2`, `linkedin` → `Briefcase`; link labels carry
  the destination name so the icon is never the only signal.

### 5.4 Theme default (delivered)

- `DEFAULT_THEME_MODE` changed `'hybrid'` → `'dark'` in `src/lib/theme.ts` and
  the `index.html` pre-paint script. Hybrid remains a valid, user-selectable
  mode. Theme/ThemeControl tests updated to the new default.

### 5.5 Deployment (delivered, config-only)

- `sites/portfolio/vercel.json` — Vite framework, `dist/` output,
  `--legacy-peer-deps` install, security headers, SPA rewrite, immutable
  caching for hashed assets and portraits. **No deployment performed.**

### 5.6 Documentation (delivered)

- `docs/INTERACTION_DESIGN.md` — the motion/interaction system.
- `docs/PRD.md` — this document.
- `docs/DEPLOYMENT.md` — host-by-host deployment guide (updated).
- Structured delivery report (this document + the PR description + the
  verification log in `README.md`).
- `README.md` updated for motion, iconography, dark default and deployment.

## 6. Constraints

- Preserve existing functionality; incremental improvements only.
- Use existing technologies unless a change is justified; avoid unnecessary
  dependencies (the `motion` and `lucide-react` additions are sanctioned by the
  user and required by the goal).
- Never claim something works without running the checks.
- Config-only deployment; do not actually deploy.
- Honest alt text; never fabricate clients/metrics/qualifications; never alter
  owner portraits.

## 7. Success criteria (verification)

The delivery is complete when, on the branch:

- `npm run typecheck` — 0 errors.
- `npm run lint` — 0 errors / 0 warnings.
- `npm run sitemap:check` — passes (17 routes).
- `npm test` — all tests pass (was 292 before the motion-deepening additions;
  grew with the new `PulseToConfirm`/`StaggerReveal` tests).
- `npm run build` — produces `dist/`.
- Deep links serve `index.html` under `npm run preview`.

The final verification log (run on this machine) is recorded in
[`README.md`](../README.md#verification-log-last-run-on-this-machine) and
mirrored in the delivery report.

## 8. Risks & mitigations

| Risk | Mitigation |
| --- | --- |
| Motion could harm accessibility | Every primitive is decorative-only, reduced-motion-safe, and tested; no content is gated behind animation. |
| Shared-element morph could jump or break | `LayoutGroup` scopes `layoutId`; the `shared` prop opts in; standalone visuals unaffected. |
| Lucide swap could break a call site | `IconName`/`IconProps` API preserved; `npm run check` + full test suite verify all call sites. |
| Dark default could regress dark-mode contrast | Dark palette is the designed token set; visual smoke review covers dark at desktop/tablet/mobile. |
| jsdom lacks `IntersectionObserver` | `StaggerReveal` falls back to immediate reveal, matching the existing `decor`/`useReveal` convention. |
| npm peer-dependency conflicts | All installs use `--legacy-peer-deps` (pre-existing typescript-eslint conflict); `vercel.json` encodes this. |

## 9. Out of scope / future work

- Real contact backend (intentionally excluded).
- Real-device and Lighthouse profiling (documented QA gaps).
- A `TEST_PLAN.md` / `ARCHITECTURE.md` are tracked as knowledge-base
  extensions but were not part of the three named deliverables; the
  interaction and deployment systems are documented in
  `INTERACTION_DESIGN.md` and `DEPLOYMENT.md`.
