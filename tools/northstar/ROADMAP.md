# Northstar continuous delivery roadmap

**Baseline:** `Dev` at `98596c944a7c8e95aaa6f4717687e0fd2872f83c` (2026-12-04)  
**Delivery model:** parallel workstreams with dependency gates; small reviewable PRs; no capability expansion that bypasses correctness, evidence, accessibility, security, or verification.

## Current baseline and closure checks

- The 76 canonical pattern demonstration videos are present in `tools/northstar/assets/videos/`; the manifest is `imported` and records checksum verification.
- Phase 1 reconciliation PR #155 is merged.
- Phase 1 browser-verification PR #156 is merged; its reported browser suite was 34/34 passing on that PR head.
- PR #151 is closed without merging; its accepted provenance, catalogue, and quality-gate work was reconciled through #155 and browser follow-up #156. The remaining importer limitation was tracked separately rather than reintroducing stale snapshots.
- The generated repository audit report for 2026-12-04 covers 32 frontends and 690 source files with 662 findings: 0 critical, 0 major and 662 minor. Confidence is 0 high, 645 medium and 17 low. The 644 spacing-token items remain a visual-consistency backlog; 17 scroll-region items are low-confidence review cues; one Company Platform heading item is a composition-dependent static false positive (the shared Section renders an h2). See `docs/UX_ENGINE_REPO_AUDIT_TRIAGE.md`.
- Deployment status checks on the 2026-11-28 `Dev` head include unrelated Vercel deployment failures and pending deployments. Keep deployment health separate from Northstar quality gates and investigate each failing project independently.

Phase 1 is considered closed only when the 76-video manifest and actual files pass the repository's checksum test, the current audit report is regenerated, the superseded PR #151 is reconciled, and all required Northstar CI jobs are green. The video manifest alone is not sufficient proof of CI or deployment health.

## Phase 2 — Canonical knowledge and catalogue integrity

**Objective:** eliminate drift between canonical pattern definitions, runtime catalogues, documentation, and knowledge records.

Work in parallel:
1. Inventory all pattern/rule/knowledge definitions and consumers.
2. Define one authoritative machine-readable source for canonical pattern metadata, preserving stable P01–P76 and X01–X16 identifiers.
3. Generate derived TypeScript/JavaScript catalogues and Markdown documentation from that source.
4. Add drift checks and migration tests before switching consumers.
5. Preserve provenance, evidence labels, review status, and explicit human approval for knowledge promotion.

Acceptance:
- One authoritative source; generated outputs are deterministic and checked in.
- No duplicate IDs, missing references, broken reciprocal links, or unreviewed knowledge promoted to canonical guidance.
- Existing CLI, API, reports, and installed plugin contracts remain backward compatible or have a documented migration.
- Focused tests fail against a deliberately drifted generated artifact and pass after regeneration.

## Phase 3 — Pattern coverage and evidence quality

**Objective:** improve coverage without turning uncertain heuristics into false positives.

Work in parallel:
1. Map every unchecked canonical pattern and extension to an evidence-backed assessment rubric.
2. Identify checks that can be implemented deterministically from source and add calibrated detectors only where evidence is reliable.
3. Add positive, negative, edge-case, and adversarial fixtures for each new detector.
4. Add human/browser assessment guidance for patterns that cannot be proven statically.
5. Measure precision and false-positive behavior before enabling new checks in strict CI.

Acceptance:
- Every P01–P76 and X01–X16 has an explicit status: automated, browser-verifiable, or human-assessed.
- New automated checks have calibrated fixtures and explainable file/line evidence.
- No silent severity inflation; confidence and limitations remain explicit.
- Coverage counts are generated from tests, not hand-maintained claims.

## Phase 4 — Design-system and component ecosystem

**Objective:** make generated guidance and component adapters safe, consistent, accessible, and usable in real projects.

Work in parallel:
1. Audit token graph, theme adapters, responsive rules, state machine, and component generation contracts.
2. Verify generated React/Tailwind output against real compilation and accessibility tests.
3. Test decorative component installation for dependency, licensing, import, and CSS isolation behavior.
4. Add end-to-end examples for forms, navigation, tables, dialogs, feedback, and data states.
5. Document supported stacks and explicit unsupported cases.

Acceptance:
- Generated code compiles in clean fixture applications.
- Keyboard, focus, reduced-motion, contrast, responsive, and loading/error/empty/success states are tested.
- Installation is idempotent, path-safe, and does not overwrite user files silently.
- Dependencies and licenses are documented for each optional component pack.

## Phase 5 — Repository-wide adoption and browser verification

**Objective:** make Northstar useful across the monorepo without hiding risk or flooding teams with noisy findings.

Work in parallel:
1. Regenerate the repository audit and triage findings by severity, confidence, product ownership, and remediation cost.
2. Separate true product defects from known detector limitations and documented exceptions.
3. Expand browser checks for critical journeys and representative responsive breakpoints.
4. Add keyboard-only and reduced-motion flows; verify focus order, dialogs, menus, and form errors.
5. Add a remediation workflow that can track finding identity across scans without silently dismissing changed evidence.

Acceptance:
- Every critical/high-confidence finding is fixed or explicitly documented with owner, rationale, and expiry/revisit condition.
- Browser coverage maps to named journeys and viewport/device assumptions.
- Screenshot baselines are regenerated only after intentional UI changes and reviewed diffs.
- Audit output is reproducible and current; no false claim that static analysis replaces assistive-technology testing.

## Phase 6 — Production readiness, security, and release

**Objective:** make the engine maintainable and distributable as a dependable developer tool.

Work in parallel:
1. Review CLI argument validation, filesystem boundaries, subprocess usage, hooks, and write permissions.
2. Verify package installation and execution from a clean consumer fixture.
3. Add compatibility and performance baselines for large repositories.
4. Review supply-chain dependencies, licenses, release metadata, and versioning.
5. Document upgrade, rollback, support, and troubleshooting procedures.

Acceptance:
- Clean-install smoke tests pass on supported Node/platform versions.
- No unsafe filesystem writes, shell interpolation, secret leakage, or unbounded resource behavior.
- Performance baselines use representative repository sizes and are reproducible.
- Release artifacts, changelog, compatibility matrix, and rollback procedure are complete.

## Continuous execution protocol

- Run the workstreams concurrently only where their file ownership and dependencies do not conflict.
- Use separate branches/PRs for catalogue source-of-truth, detector coverage, component adapters, and browser/adoption work.
- Every behavioral change follows RED → GREEN → REFACTOR and adds regression coverage.
- Run focused tests on every change; run the complete Northstar suite, typecheck, lint, strict scan, audit freshness check, production build, and relevant Playwright journeys before merge.
- Keep CI gates independent so one failure does not hide the outcome of another.
- Do not merge failing checks, suppress findings to make CI green, or report a test/deployment as successful without observed evidence.
- Update this roadmap and the audit report from verified repository state at each milestone.
- Defer new AI-assisted design generation or speculative scoring features until catalogue integrity, evidence coverage, component output, and browser verification meet their acceptance criteria.

## Verified continuation — 2026-12-04

The installer and first browser-matrix implementation were merged through [PR #182](https://github.com/MwaJr3/SynapseHub/pull/182), based on the `Dev` baseline above. Follow-up remediation is tracked in a separate PR; no new Northstar capability is included.

- **Phase 4 regression:** the component installer now tracks files/directories created by an install, rolls back only files whose content still matches the install's write, preserves concurrent/user-owned replacements, and supports a not-yet-created target root. Regression tests cover the concurrent conflict and missing-root case. Do not close Phase 4 until the Northstar unit suite is green.
- **Phase 5 browser coverage:** existing Playwright suites are wired into a 10-project matrix (nine company products plus TenantCore); a shared responsive/critical-axe smoke suite covers the other 18 Vite frontends plus Company Platform and WorkNiche. Existing portfolio, Vocal Separator, and ContextVault workflows remain in place. This is CI coverage, not proof of a passing run until the latest PR checks finish.
- **Phase 5 accessibility:** TranscriptWise now waits for reveal transitions to settle before axe assertions, uses a port-independent sign-out assertion, applies high-contrast print tokens in both theme states, and adds focus-visible indicators for fields/dialogs. A print contrast regression test was added.
- **Phase 6 evidence:** the PR publishes the generated audit report as a CI artifact. Remaining critical/high-confidence findings, dependency hygiene, deployment failures, and human assessments of P01–P76/X01–X16 remain open until evidence and owners are recorded.

The first browser run exposed a Vite-port mismatch and stale TranscriptWise assumptions; subsequent CI also exposed registration-mode test setup errors, a TenantCore server-port mismatch, print-mode contrast failures, WorkNiche's TypeScript/Next.js incompatibility, invalid smoke-artifact names, and a stale audit report. These are tracked as remediation work; phase items remain open until fresh CI and regenerated evidence verify them.
The PR's first browser run exposed a Vite-port mismatch and stale TranscriptWise test assumptions. Follow-up commits address those specific failures; the latest CI run must be green before these phase items are marked complete.


## Follow-up remediation — 2026-12-04

Follow-up work is tracked in [PR #184](https://github.com/MwaJr3/SynapseHub/pull/184) after PR #182 was merged with failing checks. The merge is the current baseline, not a verification milestone.

- Corrected invalid artifact names, TenantCore's configured E2E port, WorkNiche's unsupported TypeScript 7 compiler selection, and registration-mode assumptions in NetScope, IncidentFlow, ThreatIntel Desk, and PhishLens browser tests.
- Removed the remaining hard-coded TranscriptWise port assertion and added transition settling before print contrast scans.
- Phase 5 remediation now also targets the refreshed static findings: CyberAware Lab's badge text is darkened to exceed AA contrast; instructor and simulation controls receive explicit labels; TranscriptWise receives explicit focus-visible rings and 44px minimum targets for compact interactive controls, with browser regression coverage.
- The generated scan artifact on the PR #182 merge commit reported 726 findings across 32 frontends (4 critical, 43 major, 679 minor). It identified one high-confidence critical contrast finding in CyberAware Lab and three medium-confidence focus-removal findings in TranscriptWise. These are triage inputs, not a declaration that all findings are runtime defects.
- Root dependency audit still reports four high/critical advisories across cross-spawn, React Router, and ws. Resolve through patched compatible versions and a regenerated lockfile; do not lower the audit threshold.
- The complete generated audit artifact must be committed/refreshed after the latest remediation changes. The summary-only update in this branch is provisional and does not satisfy the detailed audit freshness gate.

- Added explicit accessible names to form controls in AssetWatch, IncidentFlow, NetScope, PhishLens, SecureCode Workbench, ThreatIntel Desk, CyberAware Lab and HashSight; the refreshed scan reports no remaining FORM-LABEL findings.
- Corrected the heading hierarchy issues exposed by the newly comprehensive scan across CyberAware Lab, SimulationPage, AssetWatch, HashSight, IncidentFlow, NetScope, PhishLens, SecureCode Workbench and ThreatIntel Desk. The final scan reports no critical, major or high-confidence defect-class findings.
- Same-repository PR CI now refreshes and publishes the generated audit report and compatible root lockfile only after the respective strict checks pass; fork PRs do not receive write permissions. Pushes are rebased/retried to avoid concurrent generated-file updates racing each other.

Phase 5 remains in progress until the refreshed report, critical/high-confidence remediation, responsive/browser suites, and manual keyboard/screen-reader checks are evidenced. Phase 6 remains open until supply-chain, release, clean-install, and security checks are green.


## Design-system and release-readiness continuation — 2026-12-04

The design and adoption work is carried on branch `design/system-motion-phase5-phase6`, based on the latest `Dev` head after PR #184 merged. This work does not introduce new Northstar product capabilities.

### Product design and adoption
- Added `docs/design/UI_UX_DESIGN_STANDARDS.md` with an evidence-led design-thinking loop, NN/g usability review checklist, WCAG 2.2 AA rules, Core Web Vitals targets, motion constraints, browser evidence requirements and an open-source library/licence policy.
- Added a shared interaction layer in `companies/shared/design-system.css` and adopted it across all 27 company-product frontends. Portfolio/challenge, Company Platform, WorkNiche and Vocal Separator use equivalent entry points/local copies because they have isolated build roots.
- The shared layer leaves each product's palette, information hierarchy and component geometry under product ownership. It applies visible keyboard focus, restrained feedback transitions, optional initial/hover movement and reduced-motion overrides.
- ChessScope uses its existing MIT Motion for React dependency for a small staggered Insights reveal. The motion duration becomes zero when reduced motion is requested. No paid Motion+ resources were introduced.
- The selected policy prefers existing Tailwind foundations, Radix primitives for complex interactive controls, shadcn/ui source patterns, Motion (MIT), Lucide (ISC) and Tabler (MIT). Libraries are not added wholesale to all apps; package/version, licence and bundle impact must be checked before app-specific adoption.

### Defect and CI remediation
- ChessScope's duplicate `NumberTicker` import and repeated Insights metrics were removed. Its promotion chooser now manages initial focus, Escape, keyboard wrapping and focus restoration; a regression test was added.
- TenantCore's browser test selects the Acme demo identity. Its browser job now starts isolated PostgreSQL and Redis services, creates the restricted runtime role, migrates and seeds fictional demo tenants, starts the API, waits for readiness and executes the real tenant workflows.
- TranscriptWise's three focus-outline removals were removed, global focus-visible feedback was added, and compact control hit areas were raised to 44px where appropriate. The scanner-reported HashSight verdict selector now has a programmatic name.
- The Northstar CSS target-size detector no longer treats SVG icons inside a button/link as separate touch targets. A regression fixture verifies this.
- The repository scan test dynamically discovers all product frontends under `companies/*/*/frontend/src` or `web/src`, and explicitly includes the challenge collection. This prevents a static list from omitting new app directories.
- The cross-app browser smoke suite now checks 320px, 768px and 1280px reflow, reduced-motion settings, keyboard focus visibility and serious/critical axe issues, in addition to boot/content/exception checks.

### Phase 5 acceptance still required
- Regenerate and review the detailed audit report and matching triage ledger from the branch's new dynamic repository scan.
- Resolve or record each remaining critical/high-confidence finding with product owner, evidence, reason and revisit date; no rule-wide suppressions.
- Verify representative journeys in keyboard-only and reduced-motion modes, at the recorded viewports. Run screen-reader checks on critical flows and record the assistive technology/version; automation does not replace this.
- Review screenshot changes only after intentional UI updates; no baseline is accepted until the visual diff is inspected.
- Confirm all cross-app smoke and detailed browser jobs are green on the final PR head.

### Phase 6 acceptance still required
- Verify Northstar CLI argument validation, path containment, installer rollback, hooks and subprocess boundaries with the full unit/regression suite.
- Verify clean consumer install, Node 20/22 compatibility and the 512-file performance budget on CI.
- Run dependency security audits and license checks at the root and product-workspace levels; commit only tested patched lockfiles. Never lower audit thresholds to obtain a green check.
- Confirm MIT release metadata, changelog, compatibility matrix, internal-only distribution, semantic tag procedure and rollback instructions. Windows/macOS remain explicitly unverified unless separate CI runs are added.
- Mark Phase 6 complete only after every gate has a successful run against the final release candidate and all remaining platform limitations are explicitly accepted by maintainers.

**Status at branch creation:** implementation is in progress; no test or release is yet claimed successful. Phase 5 and Phase 6 remain open until the acceptance evidence above is attached to the final PR/release commit.


## Latest verification — 2026-12-04 (PR #185)

The latest checked branch head at the time of this update is under PR #185. Evidence observed:
- Northstar quality gate: all 8 jobs pass, including strict repository scan/report freshness, unit/component/detector tests, typecheck, lint, production build, high-severity dependency audit, and Node 20/22 clean-install/performance.
- Connected SynapseHub workspace: backend, web and mobile jobs pass. Mobile lockfile now resolves all websocket packages to patched ws 7.5.14 / 8.23.1; `npm audit --audit-level=high` reports zero vulnerabilities and Expo Android/iOS exports pass.
- Root Playwright browser suite: latest revision is still running at last observation; earlier revision passed its root e2e including scrollability checks.
- Cross-app smoke: 3 of 20 matrix jobs have passed at last observation; remaining jobs queued/running with no failures reported on the latest revision yet.
- Detailed company Playwright suite: running at last observation; no completed results yet on latest revision.
- External Vercel deployment status contexts remain blocked by the platform's build-rate limits. These checks are not application test failures, but there is no deployment-success evidence on this branch.

Phase 5 remains open until all 20 cross-app smoke jobs and all detailed company browser jobs are green, the low-confidence scroll cues and 644 token-spacing review items are appropriately addressed or accepted with owners, and representative manual keyboard/screen-reader review is documented. Phase 6 automated Node/security/build/mobile checks are green on the observed head, but release is not closed until final-head CI completes, platform limitations are accepted, and release/tag approval is recorded. Windows/macOS CI remains unverified.
## Final browser and human-accessibility evidence work — 2026-12-04

Implementation is carried on branch fix/phase5-browser-a11y-evidence; no Northstar product capabilities are introduced.

### Browser journeys added
- FrontPage guest workspace: deterministic 18-category fixture exercises sidebar vertical scrolling, article reader vertical scrolling, overflowing article code/table horizontal scrolling, command palette result scrolling and dialog focus restoration. The sidebar is now keyboard-focusable; overflowing code/table regions receive a focusable name only when they actually overflow.
- Vocal Separator: a deterministic API/session fixture opens a long processing report, verifies keyboard focus and PageDown scrolling of the raw JSON output, and applies axe's scroll-region rule. No real audio is uploaded and no separation job is started.
- ChessScope: browser fixture checks the chessboard grid's 64 named cells, single roving tab stop, arrow-key movement, pawn promotion dialog focus, backward Tab wrap, Escape and source-square focus restoration.
- Company Platform: composed /openjarvis heading outline and /contact accessible field names, input types, required/minimum-length constraints and axe WCAG 2.2 AA/best-practice scan are checked without submitting the live contact form.
- Existing TranscriptWise browser journeys and portfolio/Vocal Separator shell, keyboard, responsive and reduced-motion checks remain in place.

### Human accessibility evidence
docs/UX_ACCESSIBILITY_HUMAN_REVIEW.md now defines five representative sessions (TranscriptWise, FrontPage, ChessScope, Vocal Separator and Company Platform), the test setup and evidence fields, and sign-off rows for NVDA/Windows, VoiceOver/macOS or iOS, and TalkBack/Android. These sessions are intentionally unsigned. Automated browser tests do not reproduce a human user's understanding of screen-reader announcements or real AT/browser combinations.

### Current acceptance boundary
- The new and existing browser suites must pass on the final PR head, including all cross-app matrix jobs, all company-product E2E jobs, TenantCore, root Playwright and strict Northstar quality/security/release gates.
- Regenerate the complete detailed audit and reconcile the triage ledger from that exact final scan.
- Human keyboard/screen-reader sessions must be completed by named reviewers, with actual AT versions, browsers, OS, spoken output, evidence and retest ownership. Do not change Pending to Pass without that record.
- Vercel deployment/build-rate limits, Windows/macOS support and any other external limitations must be explicitly accepted by maintainers; they are not silently treated as passed.

**Phase status remains open:** Phase 5 cannot close until browser results and human AT sign-offs are recorded. Phase 6 cannot close until every release/security/compatibility gate passes on the final release candidate and the remaining limitations receive maintainer acceptance.