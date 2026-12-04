# Northstar repository audit triage

**Snapshot:** 2026-11-30  
**Source:** `docs/UX_ENGINE_REPO_AUDIT.md`  
**Source report header:** generated 2026-11-29; the Phase 3 calibration PR regenerated the report after removing five markup-in-string false positives, and its Northstar CI freshness gate passed. The generated timestamp is excluded from the diff check, so the committed report date is the authoritative scan snapshot.

## Scope and distribution

The committed audit covers **32 frontends**, **670 source files** and **752 static findings**.

| Dimension | Count |
| --- | ---: |
| Critical | 30 |
| Major | 43 |
| Minor | 679 |
| High confidence | 53 |
| Medium confidence | 682 |
| Low confidence | 17 |

The finding totals by rule are:

| Rule | Findings | Initial treatment |
| --- | ---: | --- |
| `TOKEN-SPACING-01` | 644 | Batch by app and token family; do not mass-edit without visual regression checks |
| `A11Y-CONTRAST-01` | 27 | Prioritise critical contrast pairs and verify rendered theme states |
| `FORM-LABEL-01` | 22 | Verify accessible name/label association in rendered forms |
| `A11Y-TARGET-01` | 21 | Check rendered hit-box dimensions; source dimensions may omit padding |
| `A11Y-SCROLL-01` | 17 | Low-confidence review cue; verify keyboard access in browser |
| `A11Y-HEADING-01` | 14 | Verify the composed page outline, not isolated component fragments |
| `TOKEN-ELEVATION-01` | 4 | Consolidate to named elevation layers |
| `A11Y-FOCUS-01` | 3 | Verify the exact selector has a visible focus replacement |

## Concentration by application

| Frontend | Findings | Critical | Major | Minor | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| `companies/tamuzi/transcriptwise` | 631 | 29 | 21 | 581 | Main remediation focus; 569 spacing findings, 26 contrast findings, 3 focus findings |
| Vocal separator web app | 76 | 0 | 0 | 76 | 75 spacing findings and 1 low-confidence scroll cue |
| All other audited frontends combined | 45 | 1 | 22 | 22 | Triage per application and rule; do not assume a shared root cause |

The 644 spacing findings account for approximately **85.6%** of all reported findings. Most are medium-confidence minor findings concentrated in TranscriptWise and Vocal Separator. This is a prioritisation signal, not evidence that every spacing difference is a user-facing defect.

## Recommended remediation order

1. **Critical accessibility:** validate and fix the 27 contrast and 3 focus findings, starting with TranscriptWise (26 contrast, 3 focus) and the remaining critical finding in the other audited frontends. Verify light and dark themes and interactive states in a real browser.
2. **Major interaction/accessibility:** triage the 21 touch-target and remaining major findings by route and control. Measure the rendered hit box; source-level width/height alone may understate padding or wrapper size.
3. **Form and heading correctness:** verify the 22 label and 14 heading findings against the rendered, composed page. Dynamic labels, component-relative headings and conditional content need context.
4. **Spacing backlog:** group the 644 spacing findings by app, token family and repeated value. Prefer a controlled token migration with screenshot baselines over broad text replacement.
5. **Low-confidence review cues:** manually/browser-verify the 17 scroll-region findings. Do not auto-fix them from static evidence alone.

## Evidence and ownership rules

- Static findings are source-derived evidence, not a complete usability verdict. Medium- and low-confidence findings require contextual or browser verification.
- Keep the finding's rule ID, source path, line, confidence and evidence attached to every remediation issue.
- Assign ownership to the maintainers of the affected frontend. The audit does not contain reliable individual owner metadata; no individual owner is inferred here.
- Close a finding only after the relevant unit/component test, browser check or documented human review passes.
- Preserve accepted exceptions with a reason and scope; do not suppress whole rule families to reduce counts.
- Regenerate the source audit after remediation and compare by stable finding identity, not just aggregate totals.

## Verification boundaries

The audit report is static source analysis. It does not prove screen-reader announcements, task completion, focus order in every route, touch geometry, or contrast over dynamic imagery. The root Playwright suite covers the portfolio and Vocal Separator; the other frontend directories contain separate application Playwright configurations and E2E suites. Their results must be checked in their own CI contexts before claiming repository-wide browser coverage.
