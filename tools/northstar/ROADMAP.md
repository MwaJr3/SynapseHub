# Northstar continuous delivery roadmap

**Baseline:** `Dev` at `9f8ceea9ab37ba963728e26bdb2e1e5a2952f720`  
**Delivery model:** parallel workstreams with dependency gates; small reviewable PRs; no capability expansion that bypasses correctness, evidence, accessibility, security, or verification.

## Current baseline and closure checks

- The 76 canonical pattern demonstration videos are present in `tools/northstar/assets/videos/`; the manifest is `imported` and records checksum verification.
- Phase 1 reconciliation PR #155 is merged.
- Phase 1 browser-verification PR #156 is merged; its reported browser suite was 34/34 passing on that PR head.
- The older PR #151 remains open but overlaps work integrated through #155. Confirm its remaining unique diff before closing it; do not merge it blindly.
- The repository audit report is dated 2026-11-25 and reports 757 findings across 32 frontends. Regenerate it from the current `Dev` head before using those counts as a current baseline.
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
