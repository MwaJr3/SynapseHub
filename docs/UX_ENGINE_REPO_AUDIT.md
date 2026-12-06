# UX engine repository audit

Generated 2026-12-06 by `northstar scan` (`npm run ux:scan`) from Northstar's static detectors.

Scope: **33 frontends**, **713 source files**, **662 findings**.

## Method and limitations

- Static, deterministic analysis of TS/TSX/CSS/HTML source — the same rule IDs and pattern traceability as the interactive audit at `/ux-engine`. Detectors cover focus removal, 44px touch targets, form labels and accessible names, image alt text, autoFocus, heading order, document language, key handlers on non-interactive elements, keyboard-reachable scroll regions, z-index escalation, spacing tokens, motion vocabulary, reduced-motion fallbacks, WCAG contrast pairs (including `var(--token)` colour resolution) and hover-only handlers.
- Low-confidence scroll-region cues and medium-confidence structural heuristics need a human or runtime check; the Playwright browser suite (`e2e/`) confirms them against the rendered DOM.
- Runtime accessibility is enforced separately by axe-core (`src/test/axe-a11y.test.tsx`) against the rendered DOM; this static scan cannot execute the interfaces.
- Findings carry confidence levels: **high** for mechanical facts (outline removal, missing labels, z-index, contrast math), **medium/low** for structural heuristics that still need a human or runtime check.
- This scan does not execute the interfaces: runtime keyboard navigation, screen-reader output, rendered hit-box geometry and visual contrast over images remain manual verification steps.
- Python backends, CLI tools and data notebooks are out of scope because they ship no UI.

## Summary

| Frontend | Files | Critical | Major | Minor | Nice | High conf. | Medium | Low |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Portfolio website | 83 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Challenge collection | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Company platform (Next.js) | 131 | 0 | 0 | 1 | 0 | 0 | 1 | 0 |
| WorkNiche (Next.js) | 80 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Vocal separator web app | 14 | 0 | 0 | 76 | 0 | 0 | 75 | 1 |
| companies/tamuzi/campusflow | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/classconnect | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/cyberaware-lab | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/eduaccess | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/learnbridge | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/learnpulse | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/openlearn-commons | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/pathwise | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/reachlearn | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/teachcraft | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/tessera | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/transcriptwise | 30 | 0 | 0 | 577 | 0 | 0 | 569 | 8 |
| companies/tamuzi/tutorspring | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/assetwatch | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/chessscope | 28 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/circuitlab-calc | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/dependsecure | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/fileguard | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/frontpage | 36 | 0 | 0 | 8 | 0 | 0 | 0 | 8 |
| companies/velaqori/hashsight | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/incidentflow | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/netscope | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/phishlens | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/secops-dash | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/securecode-workbench | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/sentinelcore | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/sentinellog | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/threatintel-desk | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

## Portfolio website

Root: `src` — 0 findings.

No findings — every static detector passed.

## Challenge collection

Root: `challenges/src` — 0 findings.

No findings — every static detector passed.

## Company platform (Next.js)

Root: `company-platform/src` — 1 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | medium | A11Y-HEADING-01 (P62/P41) | `company-platform/src/app/openjarvis/page.tsx:113` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |

## WorkNiche (Next.js)

Root: `workniche/src` — 0 findings.

No findings — every static detector passed.

## Vocal separator web app

Root: `vocal-separator/web/src` — 76 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:86` | Rule ".header-inner" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 2 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:96` | Rule ".brand-block" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 3 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:135` | Rule ".header-actions" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 4 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:143` | Rule ".availability-chip" uses literal spacing 7, 6, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 5 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:188` | Rule ".page" uses literal spacing 30, 56px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 6 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:202` | Rule ".panel-heading" uses literal spacing 18, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 7 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:253` | Rule ".button" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 8 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:309` | Rule ".button.large" uses literal spacing 13, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 9 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:333` | Rule ".alert" uses literal spacing 18, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 10 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:354` | Rule ".alert.inline" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 11 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:373` | Rule ".auth-layout" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 12 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:408` | Rule ".capability-grid" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 13 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:415` | Rule ".capability-grid article" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 14 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:430` | Rule ".capability-grid h2" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 15 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:447` | Rule ".honesty-panel h2" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 16 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:453` | Rule ".honesty-list" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 17 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:475` | Rule ".segmented-control" uses literal spacing 6, 22, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 18 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:524` | Rule ".inline-form select" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 19 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:540` | Rule ".compact-field select" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 20 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:563` | Rule ".auth-health" uses literal spacing 26, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 21 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:569` | Rule ".auth-health h3" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 22 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:579` | Rule ".system-list > div" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 23 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:608` | Rule ".compact-system" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 24 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:619` | Rule ".content-column" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 25 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:631` | Rule ".stem-list" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 26 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:639` | Rule ".project-list" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 27 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:672` | Rule ".project-card" uses literal spacing 5, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 28 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:719` | Rule ".selected-job-chip" uses literal spacing 13, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 29 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:739` | Rule ".file-row" uses literal spacing 18, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 30 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:767` | Rule ".dropzone" uses literal spacing 18, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 31 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:829` | Rule ".selected-file" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 32 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:853` | Rule ".options-grid" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 33 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:875` | Rule ".radio-card" uses literal spacing 13, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 34 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:898` | Rule ".radio-card span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 35 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:913` | Rule ".check-field" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 36 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:944` | Rule ".large-check" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 37 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:951` | Rule ".practice-banner" uses literal spacing 13, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 38 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:962` | Rule ".job-row" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 39 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1014` | Rule ".section-actions" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 40 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1043` | Rule ".stages-list" uses literal spacing 9, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 41 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1051` | Rule ".stage-row" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 42 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1102` | Rule ".warning-list" uses literal spacing 18, 14, 34px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 43 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1112` | Rule ".warning-list.compact" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 44 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1119` | Rule ".summary-grid" uses literal spacing 14, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 45 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1126` | Rule ".summary-card" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 46 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1154` | Rule ".export-bar" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 47 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1179` | Rule ".transport" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 48 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1211` | Rule ".transport-grid .check-field" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 49 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1233` | Rule ".download-link" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 50 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1267` | Rule ".pitch-section" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 51 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1285` | Rule ".subsection-heading p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 52 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1309` | Rule ".pitch-legend" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 53 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1318` | Rule ".pitch-legend span" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 54 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1335` | Rule ".stem-row" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 55 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1351` | Rule ".stem-identity" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 56 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1358` | Rule ".stem-title-row" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 57 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1387` | Rule ".stem-wave" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 58 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1404` | Rule ".stem-controls" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 59 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1424` | Rule ".stem-details" uses literal spacing 15, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 60 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1437` | Rule ".metric-grid > div" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 61 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1445` | Rule ".inline-form" uses literal spacing 10, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 62 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1457` | Rule ".download-row" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 63 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1502` | Rule ".model-card" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 64 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1525` | Rule ".model-heading p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 65 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1560` | Rule ".voice-metrics" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 66 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1564` | Rule ".prediction-list" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 67 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1571` | Rule ".prediction-list span" uses literal spacing 6, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 68 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1581` | Rule ".withheld-box" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 69 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1586` | Rule ".voice-actions" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 70 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1604` | Rule ".raw-json" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 71 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1611` | Rule ".raw-json summary" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 72 | minor | low | A11Y-SCROLL-01 (P46/P10) | `vocal-separator/web/src/styles.css:1618` | Rule ".raw-json pre" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 73 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1642` | Rule ".empty-state" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 74 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1652` | Rule ".admin-summary" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 75 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1703` | Rule ".page" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 76 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `vocal-separator/web/src/styles.css:1725` | Rule ".panel" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |

## companies/tamuzi/campusflow

Root: `companies/tamuzi/campusflow/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/tamuzi/classconnect

Root: `companies/tamuzi/classconnect/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/tamuzi/cyberaware-lab

Root: `companies/tamuzi/cyberaware-lab/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/tamuzi/eduaccess

Root: `companies/tamuzi/eduaccess/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/tamuzi/learnbridge

Root: `companies/tamuzi/learnbridge/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/tamuzi/learnpulse

Root: `companies/tamuzi/learnpulse/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/tamuzi/openlearn-commons

Root: `companies/tamuzi/openlearn-commons/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/tamuzi/pathwise

Root: `companies/tamuzi/pathwise/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/tamuzi/reachlearn

Root: `companies/tamuzi/reachlearn/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/tamuzi/teachcraft

Root: `companies/tamuzi/teachcraft/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/tamuzi/tessera

Root: `companies/tamuzi/tessera/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/tamuzi/transcriptwise

Root: `companies/tamuzi/transcriptwise/frontend/src` — 577 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:156` | Rule "select" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 2 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:206` | Rule "label" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 3 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:216` | Rule "legend" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 4 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:229` | Rule ".checkbox-label" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 5 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:264` | Rule ".stack" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 6 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:272` | Rule ".button" uses literal spacing 9, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 7 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:311` | Rule ".button.small" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 8 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:322` | Rule ".subtle-link" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 9 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:363` | Rule ".button-row" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 10 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:370` | Rule ".eyebrow" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 11 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:399` | Rule ".dot-separator" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 12 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:403` | Rule ".badge" uses literal spacing 5, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 13 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:437` | Rule ".notice" uses literal spacing 10, 13, 15, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 14 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:470` | Rule ".notice-actions" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 15 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:477` | Rule ".notice p" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 16 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:485` | Rule ".label-with-icon" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 17 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:490` | Rule ".spinner-wrap" uses literal spacing 11, 55px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 18 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:499` | Rule ".spinner-wrap.small" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 19 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:557` | Rule ".skip-link" uses literal spacing 10, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 20 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:580` | Rule ".sidebar" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 21 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:591` | Rule ".sidebar-brand" uses literal spacing 28, 22, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 22 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:594` | Rule ".brand" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 23 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:638` | Rule ".workspace-label" uses literal spacing 9, 20, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 24 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:670` | Rule ".sidebar-new" uses literal spacing 18, 27, 10, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 25 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:696` | Rule ".nav-label" uses literal spacing 30, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 26 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:704` | Rule ".main-nav" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 27 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:707` | Rule ".main-nav a" uses literal spacing 11, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 28 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:740` | Rule ".nav-count" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 29 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:755` | Rule ".sidebar-note" uses literal spacing 20, 19, 23, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 30 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:768` | Rule ".sidebar-note .little-spark" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 31 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:777` | Rule ".sidebar-note p" uses literal spacing 7, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 32 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:783` | Rule ".sidebar-note a" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 33 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:797` | Rule ".sidebar-profile" uses literal spacing 18, 19, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 34 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:802` | Rule ".sidebar-profile > button" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 35 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:855` | Rule ".topbar" uses literal spacing 15, 37px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 36 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:869` | Rule ".topbar-end" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 37 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:875` | Rule ".breadcrumbs" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 38 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:895` | Rule ".topbar-end" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 39 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:898` | Rule ".topbar-tagline" uses literal spacing 6, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 40 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:928` | Rule ".mobile-sidebar" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 41 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:947` | Rule ".mobile-sidebar .sidebar-brand" uses literal spacing 38px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 42 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:950` | Rule ".workspace-page" uses literal spacing 34, 42, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 43 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:956` | Rule ".page-heading" uses literal spacing 25, 5, 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 44 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:963` | Rule ".page-heading .eyebrow" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 45 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:971` | Rule ".page-heading p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 46 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:977` | Rule ".section-heading" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 47 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:989` | Rule ".section-heading .eyebrow" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 48 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:995` | Rule ".workspace-footer" uses literal spacing 26, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 49 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1005` | Rule ".workspace-footer > span:last-child" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 50 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1015` | Rule ".dashboard-page" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 51 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1021` | Rule ".dashboard-hero" uses literal spacing 15, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 52 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1032` | Rule ".hero-copy h1" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 53 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1064` | Rule ".hero-pills" uses literal spacing 9, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 54 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1071` | Rule ".hero-pills > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 55 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1131` | Rule ".source-tile" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 56 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1148` | Rule ".video-play" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 57 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1159` | Rule ".video-line" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 58 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1212` | Rule ".sheet-top" uses literal spacing 5, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 59 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1227` | Rule ".sheet-title" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 60 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1236` | Rule ".sheet-text-line" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 61 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1244` | Rule ".sheet-text-line.shorter" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 62 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1248` | Rule ".sheet-check" uses literal spacing 6, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 63 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1288` | Rule ".art-caption" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 64 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1311` | Rule ".composer-top" uses literal spacing 23, 26, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 65 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1318` | Rule ".composer-top h2" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 66 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1328` | Rule ".example-button" uses literal spacing 6, 7, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 67 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1348` | Rule ".input-tabs" uses literal spacing 29, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 68 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1355` | Rule ".input-tabs > button" uses literal spacing 9, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 69 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1377` | Rule ".composer-body" uses literal spacing 22, 26, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 70 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1381` | Rule ".url-entry" uses literal spacing 5, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 71 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1397` | Rule ".url-entry input" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 72 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1428` | Rule ".language-option > summary" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 73 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1436` | Rule ".language-option > label" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 74 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1448` | Rule ".retrieval-disclosure" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 75 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1454` | Rule ".composer-footer" uses literal spacing 26, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 76 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1466` | Rule ".composer-footer > a" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 77 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1485` | Rule ".transcript-title-input" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 78 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1493` | Rule ".paste-input textarea" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 79 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1500` | Rule ".paste-footer" uses literal spacing 15, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 80 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1509` | Rule ".paste-footer > div" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 81 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1517` | Rule ".sample-disclosure" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 82 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1525` | Rule ".dropzone" uses literal spacing 15, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 83 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1546` | Rule ".dropzone p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 84 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1570` | Rule ".upload-bottom" uses literal spacing 15, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 85 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1581` | Rule ".retrieval-progress" uses literal spacing 14, 17, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 86 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1598` | Rule ".how-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 87 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1604` | Rule ".how-item" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 88 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1647` | Rule ".how-item h3" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 89 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1657` | Rule ".library-invitation" uses literal spacing 30, 13, 17, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 90 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1687` | Rule ".library-invitation > a" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 91 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1696` | Rule ".recent-grid" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 92 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1701` | Rule ".recent-card" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 93 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1740` | Rule ".recent-card-type" uses literal spacing 15, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 94 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1747` | Rule ".recent-card h3" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 95 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1763` | Rule ".activity-line" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 96 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1772` | Rule ".activity-line > span" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 97 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1809` | Rule ".dropdown-menu" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 98 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1821` | Rule ".dropdown-menu > a" uses literal spacing 9, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 99 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1840` | Rule ".dropdown-label" uses literal spacing 9, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 100 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1870` | Rule ".dialog" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 101 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1870` | Rule ".dialog" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 102 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1891` | Rule ".dialog-heading" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 103 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1908` | Rule ".dialog-heading > .icon-button" uses literal spacing 7, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 104 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1919` | Rule ".dialog-footer" uses literal spacing 10, 23, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 105 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1928` | Rule ".form-stack" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 106 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1931` | Rule ".auth-emblem" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 107 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1942` | Rule ".auth-switch" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 108 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1951` | Rule ".auth-footnote" uses literal spacing 7, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 109 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1965` | Rule ".delete-preview" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 110 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1981` | Rule ".section-edit-fields" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 111 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1981` | Rule ".section-edit-fields" uses literal spacing 18, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 112 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1989` | Rule ".edit-item" uses literal spacing 14, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 113 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2008` | Rule ".workflow-steps" uses literal spacing 19, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 114 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2020` | Rule ".workflow-steps > li" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 115 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2060` | Rule ".new-page-heading" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 116 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2073` | Rule ".new-help-grid" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 117 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2079` | Rule ".new-help-grid > div > svg" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 118 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2083` | Rule ".new-help-grid strong" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 119 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2097` | Rule ".review-heading" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 120 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2100` | Rule ".review-heading > .text-button" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 121 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2109` | Rule ".review-heading p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 122 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2114` | Rule ".review-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 123 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2120` | Rule ".panel-heading" uses literal spacing 10, 19, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 124 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2152` | Rule ".source-metadata" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 125 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2158` | Rule ".source-facts" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 126 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2167` | Rule ".source-facts > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 127 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2172` | Rule ".source-metadata > .subtle-link" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 128 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2176` | Rule ".language-label" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 129 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2180` | Rule ".language-label input" uses literal spacing 6, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 130 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2184` | Rule ".editor-toolbar" uses literal spacing 7, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 131 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2198` | Rule ".small-tabs > button" uses literal spacing 5, 6, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 132 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2218` | Rule ".editor-actions" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 133 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2235` | Rule ".segment-editor" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 134 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2235` | Rule ".segment-editor" uses literal spacing 7, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 135 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2240` | Rule ".edit-segment" uses literal spacing 5, 10, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 136 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2250` | Rule ".segment-gutter" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 137 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2270` | Rule ".edit-segment textarea" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 138 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2287` | Rule ".original-preview" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 139 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2287` | Rule ".original-preview" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 140 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2301` | Rule ".editor-footer" uses literal spacing 13, 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 141 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2314` | Rule ".source-save-bar" uses literal spacing 14, 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 142 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2330` | Rule ".options-panel" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 143 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2333` | Rule ".options-heading" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 144 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2336` | Rule ".options-heading .little-spark" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 145 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2343` | Rule ".options-heading p" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 146 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2348` | Rule ".options-panel > fieldset" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 147 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2367` | Rule ".level-options > label" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 148 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2388` | Rule ".depth-option" uses literal spacing 9, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 149 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2432` | Rule ".depth-option strong" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 150 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2451` | Rule ".more-options" uses literal spacing 18, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 151 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2465` | Rule ".more-options > div" uses literal spacing 13, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 152 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2482` | Rule ".mode-notice" uses literal spacing 7, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 153 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2491` | Rule ".mode-notice > .provider-dot" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 154 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2502` | Rule ".generate-button" uses literal spacing 19, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 155 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2510` | Rule ".options-footnote" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 156 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2517` | Rule ".below-panel-note" uses literal spacing 6, 13, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 157 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2534` | Rule ".pagination" uses literal spacing 20, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 158 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2547` | Rule ".guide-page" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 159 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2567` | Rule ".guide-header" uses literal spacing 27, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 160 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2570` | Rule ".guide-eyebrow" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 161 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2576` | Rule ".guide-eyebrow > .badge" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 162 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2592` | Rule ".guide-source-line" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 163 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2601` | Rule ".guide-source-line > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 164 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2606` | Rule ".mini-tag" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 165 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2613` | Rule ".guide-mode-banner" uses literal spacing 11, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 166 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2637` | Rule ".guide-mode-banner > details > summary" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 167 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2658` | Rule ".guide-mode-banner > details > div > p + p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 168 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2661` | Rule ".regeneration-status" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 169 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2676` | Rule ".workspace-grid" uses literal spacing 28, 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 170 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2687` | Rule ".guide-navigation > .eyebrow" uses literal spacing 14, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 171 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2697` | Rule ".guide-navigation nav > button" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 172 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2729` | Rule ".guide-navigation nav > button.nav-section-divider" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 173 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2738` | Rule ".guide-nav-foot" uses literal spacing 29, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 174 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2744` | Rule ".guide-nav-foot > svg" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 175 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2753` | Rule ".guide-nav-foot p" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 176 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2759` | Rule ".guide-reading" uses literal spacing 29, 33px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 177 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2768` | Rule ".reading-heading" uses literal spacing 14, 22, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 178 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2788` | Rule ".section-controls" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 179 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2810` | Rule ".learning-item + .learning-item" uses literal spacing 28, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 180 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2815` | Rule ".learning-item h3" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 181 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2821` | Rule ".provenance-label" uses literal spacing 5, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 182 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2858` | Rule ".rich-text > ol + p" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 183 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2865` | Rule ".rich-text ul" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 184 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2870` | Rule ".rich-text ol" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 185 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2875` | Rule ".rich-text li" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 186 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2879` | Rule ".rich-text h3" uses literal spacing 20, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 187 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2887` | Rule ".rich-text pre" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 188 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2887` | Rule ".rich-text pre" uses literal spacing 17, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 189 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2905` | Rule ".rich-text :not(pre) > code" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 190 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2913` | Rule ".rich-text blockquote" uses literal spacing 17, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 191 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2924` | Rule ".table-scroll" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 192 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2924` | Rule ".table-scroll" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 193 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2935` | Rule ".rich-text th" uses literal spacing 9, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 194 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2950` | Rule ".section-takeaways .learning-item" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 195 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2955` | Rule ".takeaway-number" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 196 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2972` | Rule ".item-details" uses literal spacing 18, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 197 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2975` | Rule ".item-details > div" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 198 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2995` | Rule ".source-refs" uses literal spacing 6, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 199 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3002` | Rule ".source-refs > button" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 200 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3021` | Rule ".section-quotes .rich-text" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 201 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3029` | Rule ".continue-learning" uses literal spacing 31, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 202 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3038` | Rule ".continue-learning h3" uses literal spacing 7, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 203 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3043` | Rule ".continue-learning > div:last-child" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 204 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3048` | Rule ".continue-learning button" uses literal spacing 10, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 205 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3069` | Rule ".reading-footer" uses literal spacing 10, 35, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 206 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3081` | Rule ".reading-footer > span:first-child" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 207 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3087` | Rule ".source-reader-toolbar" uses literal spacing 10, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 208 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3102` | Rule ".source-passages" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 209 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3105` | Rule ".source-passage" uses literal spacing 13, 19, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 210 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3137` | Rule ".transcript-reader > .button" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 211 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3140` | Rule ".transcript-reader .original-preview" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 212 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3145` | Rule ".personal-notes > p" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 213 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3151` | Rule ".personal-notes textarea" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 214 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3157` | Rule ".notes-save-bar" uses literal spacing 10, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 215 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3169` | Rule ".processing-view" uses literal spacing 30, 80, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 216 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3235` | Rule ".processing-status" uses literal spacing 23, 30, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 217 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3243` | Rule ".processing-status > p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 218 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3255` | Rule ".task-progress-track" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 219 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3266` | Rule ".processing-view > .button-row" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 220 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3292` | Rule ".learning-section-intro p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 221 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3298` | Rule ".quiz-meter" uses literal spacing 10, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 222 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3310` | Rule ".quiz-question" uses literal spacing 29, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 223 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3315` | Rule ".quiz-question > legend" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 224 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3340` | Rule ".quiz-question legend small" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 225 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3358` | Rule ".quiz-options > label" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 226 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3403` | Rule ".quiz-submit" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 227 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3417` | Rule ".quiz-result-banner" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 228 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3456` | Rule ".question-review" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 229 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3464` | Rule ".question-review h3" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 230 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3472` | Rule ".submitted-answer" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 231 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3487` | Rule ".submitted-answer p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 232 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3492` | Rule ".expected-answer" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 233 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3495` | Rule ".expected-answer > .rich-text" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 234 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3499` | Rule ".expected-answer > p" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 235 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3504` | Rule ".quiz-history" uses literal spacing 29, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 236 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3514` | Rule ".quiz-history > button" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 237 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3534` | Rule ".flashcard-toolbar" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 238 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3544` | Rule ".flashcard-toolbar > span" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 239 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3554` | Rule ".study-progress" uses literal spacing 13, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 240 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3558` | Rule ".study-card" uses literal spacing 27, 30, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 241 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3588` | Rule ".study-card-content" uses literal spacing 21, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 242 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3597` | Rule ".study-card-content > p" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 243 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3613` | Rule ".keyboard-key" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 244 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3625` | Rule ".study-card-bottom" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 245 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3632` | Rule ".study-card-bottom > a" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 246 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3642` | Rule ".study-hint" uses literal spacing 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 247 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3649` | Rule ".card-rating" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 248 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3657` | Rule ".card-rating > p > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 249 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3662` | Rule ".card-rating > div:not(.spinner-wrap)" uses literal spacing 9, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 250 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3668` | Rule ".card-rating > div > button" uses literal spacing 6, 13, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 251 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3710` | Rule ".study-complete" uses literal spacing 40px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 252 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3718` | Rule ".complete-illustration" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 253 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3741` | Rule ".study-complete .button-row" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 254 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3747` | Rule ".flashcard-page-grid" uses literal spacing 45, 35px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 255 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3757` | Rule ".study-sidebar > .section-icon" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 256 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3766` | Rule ".study-sidebar > p" uses literal spacing 10, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 257 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3782` | Rule ".study-numbers" uses literal spacing 29, 21, 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 258 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3800` | Rule ".study-tip" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 259 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3804` | Rule ".study-tip > svg" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 260 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3814` | Rule ".study-tip p" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 261 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3819` | Rule ".schedule-details" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 262 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3834` | Rule ".schedule-details p" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 263 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3840` | Rule ".study-page-footnote" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 264 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3850` | Rule ".empty-state" uses literal spacing 60, 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 265 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3858` | Rule ".empty-icon" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 266 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3892` | Rule ".guest-banner" uses literal spacing 14, 18, 5, 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 267 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3928` | Rule ".library-tabs" uses literal spacing 15, 27, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 268 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3936` | Rule ".library-tabs > div" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 269 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3940` | Rule ".library-tabs > div > button" uses literal spacing 6, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 270 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3955` | Rule ".library-tabs > .muted" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 271 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3959` | Rule ".library-toolbar" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 272 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3967` | Rule ".search-box" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 273 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3981` | Rule ".search-box > input" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 274 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4018` | Rule ".library-filters select" uses literal spacing 9, 27, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 275 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4040` | Rule ".select-with-icon select" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 276 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4063` | Rule ".library-tags" uses literal spacing 7, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 277 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4075` | Rule ".tag-filter" uses literal spacing 5, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 278 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4092` | Rule ".library-results.grid" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 279 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4097` | Rule ".library-card" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 280 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4116` | Rule ".library-card-top" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 281 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4127` | Rule ".library-card-badges .badge" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 282 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4140` | Rule ".library-card-main" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 283 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4145` | Rule ".library-source" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 284 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4168` | Rule ".card-organizing" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 285 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4189` | Rule ".library-card-footer" uses literal spacing 7, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 286 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4217` | Rule ".library-results.list" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 287 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4222` | Rule ".library-results.list .library-card" uses literal spacing 20, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 288 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4252` | Rule ".library-retention" uses literal spacing 6, 19, 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 289 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4271` | Rule ".settings-grid" uses literal spacing 33px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 290 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4278` | Rule ".settings-nav" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 291 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4298` | Rule ".settings-content" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 292 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4304` | Rule ".settings-section" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 293 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4308` | Rule ".settings-section-heading" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 294 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4323` | Rule ".settings-section-heading p" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 295 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4334` | Rule ".theme-option" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 296 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4358` | Rule ".theme-miniature > div" uses literal spacing 10, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 297 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4370` | Rule ".theme-miniature > div > span:first-child" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 298 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4399` | Rule ".theme-option > div:nth-child(2)" uses literal spacing 6, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 299 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4413` | Rule ".theme-option p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 300 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4419` | Rule ".settings-form-grid" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 301 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4431` | Rule ".settings-save" uses literal spacing 19, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 302 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4441` | Rule ".integration-row" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 303 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4470` | Rule ".integration-row p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 304 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4480` | Rule ".configuration-note" uses literal spacing 9, 13, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 305 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4495` | Rule ".account-settings-callout" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 306 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4509` | Rule ".account-settings-callout p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 307 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4543` | Rule ".privacy-details" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 308 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4550` | Rule ".privacy-details ul" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 309 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4558` | Rule ".privacy-details li" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 310 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4565` | Rule ".data-actions" uses literal spacing 19, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 311 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4581` | Rule ".help-journey" uses literal spacing 25, 30, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 312 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4587` | Rule ".help-journey .how-icon" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 313 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4590` | Rule ".help-journey h2" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 314 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4601` | Rule ".help-page > .notice" uses literal spacing 34px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 315 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4604` | Rule ".help-content" uses literal spacing 37, 31px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 316 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4611` | Rule ".help-content .section-heading" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 317 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4620` | Rule ".faq-list > details" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 318 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4624` | Rule ".faq-list > details > summary" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 319 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4641` | Rule ".faq-list > details > p" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 320 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4647` | Rule ".help-side-panel" uses literal spacing 22, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 321 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4651` | Rule ".help-side-panel > svg" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 322 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4659` | Rule ".help-side-panel p" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 323 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4665` | Rule ".help-side-panel dl" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 324 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4680` | Rule ".help-api-link" uses literal spacing 9, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 325 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4695` | Rule ".help-api-link p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 326 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4700` | Rule ".help-api-link a" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 327 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4710` | Rule ".landing-header" uses literal spacing 40, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 328 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4721` | Rule ".landing-header > nav" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 329 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4731` | Rule ".landing-header > div" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 330 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4736` | Rule ".landing main" uses literal spacing 36px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 331 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4741` | Rule ".landing-hero" uses literal spacing 69, 60px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 332 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4746` | Rule ".landing-eyebrow" uses literal spacing 7, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 333 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4759` | Rule ".landing-hero h1" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 334 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4774` | Rule ".landing-hero > .button-row" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 335 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4777` | Rule ".landing-hero .button" uses literal spacing 13, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 336 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4781` | Rule ".landing-no-account" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 337 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4790` | Rule ".landing-flow" uses literal spacing 55px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 338 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4797` | Rule ".landing-flow > div" uses literal spacing 28, 17, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 339 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4813` | Rule ".flow-icon" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 340 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4838` | Rule ".landing-flow strong" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 341 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4858` | Rule ".flow-inputs" uses literal spacing 6, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 342 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4864` | Rule ".flow-inputs > span" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 343 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4874` | Rule ".flow-concept" uses literal spacing 5, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 344 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4893` | Rule ".landing-section h2" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 345 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4904` | Rule ".landing-features" uses literal spacing 39, 46px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 346 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4911` | Rule ".landing-features article > svg" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 347 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4920` | Rule ".landing-features p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 348 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4926` | Rule ".landing-example" uses literal spacing 70, 46px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 349 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4947` | Rule ".landing-example > div > .text-button" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 350 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4950` | Rule ".example-caption" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 351 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4965` | Rule ".example-guide-top" uses literal spacing 9, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 352 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5001` | Rule ".example-guide h3" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 353 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5010` | Rule ".example-next-step" uses literal spacing 14, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 354 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5020` | Rule ".example-next-step p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 355 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5026` | Rule ".example-guide-bottom" uses literal spacing 13, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 356 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5035` | Rule ".landing-truth" uses literal spacing 17, 43, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 357 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5054` | Rule ".landing-truth p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 358 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5059` | Rule ".landing-cta" uses literal spacing 65, 75px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 359 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5063` | Rule ".landing-cta h2" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 360 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5073` | Rule ".landing-cta .button" uses literal spacing 25, 13, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 361 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5077` | Rule ".landing-footer" uses literal spacing 26, 36, 35, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 362 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5102` | Rule ".landing-footer > a:last-child" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 363 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5112` | Rule ".workspace-page" uses literal spacing 40px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 364 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5115` | Rule ".dashboard-page" uses literal spacing 40px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 365 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5127` | Rule ".composer-top" uses literal spacing 27, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 366 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5131` | Rule ".composer-body" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 367 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5135` | Rule ".how-section" uses literal spacing 38px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 368 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5140` | Rule ".sidebar-brand" uses literal spacing 22, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 369 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5144` | Rule ".workspace-label" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 370 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5147` | Rule ".sidebar-new" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 371 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5154` | Rule ".sidebar-note p" uses literal spacing 5, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 372 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5160` | Rule ".sidebar-profile" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 373 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5168` | Rule ".sidebar-brand" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 374 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5179` | Rule ".workspace-label" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 375 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5182` | Rule ".sidebar-new" uses literal spacing 14, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 376 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5190` | Rule ".topbar" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 377 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5193` | Rule ".workspace-page" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 378 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5209` | Rule ".learning-illustration" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 379 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5238` | Rule ".how-grid" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 380 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5241` | Rule ".how-item" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 381 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5260` | Rule ".workspace-grid" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 382 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5264` | Rule ".guide-navigation nav > button" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 383 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5272` | Rule ".guide-reading" uses literal spacing 25, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 384 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5278` | Rule ".review-grid" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 385 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5282` | Rule ".options-panel" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 386 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5288` | Rule ".panel-heading" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 387 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5295` | Rule ".source-facts" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 388 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5298` | Rule ".library-results.grid" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 389 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5311` | Rule ".guest-banner" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 390 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5320` | Rule ".settings-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 391 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5327` | Rule ".settings-section" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 392 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5330` | Rule ".flashcard-page-grid" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 393 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5334` | Rule ".landing-header" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 394 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5337` | Rule ".landing-example" uses literal spacing 40, 35px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 395 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5357` | Rule ".workspace-label" uses literal spacing 13, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 396 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5367` | Rule ".sidebar-new" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 397 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5375` | Rule ".main-nav" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 398 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5385` | Rule ".sidebar-note" uses literal spacing 15, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 399 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5398` | Rule ".sidebar-profile" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 400 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5407` | Rule ".workspace-page" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 401 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5410` | Rule ".topbar" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 402 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5419` | Rule ".dashboard-hero" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 403 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5434` | Rule ".learning-illustration" uses literal spacing 60px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 404 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5438` | Rule ".hero-pills" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 405 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5444` | Rule ".how-item" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 406 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5485` | Rule ".workspace-grid" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 407 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5489` | Rule ".guide-navigation nav > button" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 408 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5499` | Rule ".guide-reading" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 409 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5522` | Rule ".study-card" uses literal spacing 23, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 410 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5546` | Rule ".topbar" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 411 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5553` | Rule ".workspace-page" uses literal spacing 29, 28, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 412 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5568` | Rule ".dashboard-page" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 413 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5586` | Rule ".landing-header > nav" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 414 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5597` | Rule ".landing-example" uses literal spacing 30, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 415 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5607` | Rule ".landing-features" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 416 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5619` | Rule ".landing-hero" uses literal spacing 53px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 417 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5624` | Rule ".review-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 418 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5669` | Rule ".workspace-grid" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 419 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5676` | Rule ".mobile-guide-nav" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 420 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5694` | Rule ".mobile-guide-nav > select" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 421 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5701` | Rule ".guide-reading" uses literal spacing 27, 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 422 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5717` | Rule ".guest-banner" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 423 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5728` | Rule ".library-results.list .library-card" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 424 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5736` | Rule ".library-results.list .library-card-top" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 425 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5745` | Rule ".settings-grid" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 426 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5752` | Rule ".flashcard-page-grid" uses literal spacing 27, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 427 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5771` | Rule ".study-sidebar > p" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 428 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5778` | Rule ".study-sidebar > .checkbox-label" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 429 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5783` | Rule ".study-numbers" uses literal spacing 21, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 430 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5801` | Rule ".help-content" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 431 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5816` | Rule ".help-journey" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 432 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5825` | Rule ".landing-header" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 433 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5832` | Rule ".landing main" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 434 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5864` | Rule ".landing-features" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 435 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5873` | Rule ".landing-example" uses literal spacing 29, 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 436 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5901` | Rule ".landing-footer" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 437 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5913` | Rule ".breadcrumbs" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 438 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5942` | Rule ".mobile-menu-button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 439 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5945` | Rule ".workspace-page" uses literal spacing 25, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 440 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5951` | Rule ".dashboard-hero" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 441 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5959` | Rule ".hero-copy h1" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 442 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5977` | Rule ".hero-pills" uses literal spacing 18, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 443 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5987` | Rule ".composer-top" uses literal spacing 20, 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 444 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5999` | Rule ".example-button" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 445 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6010` | Rule ".input-tabs" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 446 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6015` | Rule ".input-tabs > button" uses literal spacing 5, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 447 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6025` | Rule ".composer-body" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 448 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6028` | Rule ".url-entry" uses literal spacing 10, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 449 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6035` | Rule ".url-entry > input" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 450 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6049` | Rule ".url-entry .button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 451 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6055` | Rule ".input-context" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 452 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6071` | Rule ".retrieval-disclosure" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 453 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6076` | Rule ".composer-footer" uses literal spacing 11, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 454 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6092` | Rule ".paste-footer" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 455 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6116` | Rule ".dropzone" uses literal spacing 20, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 456 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6142` | Rule "  .recent-section" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 457 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6146` | Rule ".section-heading" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 458 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6172` | Rule ".how-item" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 459 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6180` | Rule ".how-item h3" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 460 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6191` | Rule ".library-invitation" uses literal spacing 28, 11, 17, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 461 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6207` | Rule ".library-invitation > a" uses literal spacing 45, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 462 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6223` | Rule ".recent-card" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 463 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6236` | Rule ".activity-line" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 464 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6243` | Rule ".page-heading" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 465 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6265` | Rule ".workflow-steps" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 466 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6270` | Rule ".workflow-steps > li" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 467 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6285` | Rule ".new-page-heading" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 468 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6299` | Rule ".new-help-grid" uses literal spacing 22, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 469 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6313` | Rule ".new-help-grid strong" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 470 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6328` | Rule ".review-grid" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 471 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6331` | Rule ".panel-heading" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 472 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6345` | Rule ".source-metadata" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 473 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6354` | Rule ".source-facts" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 474 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6361` | Rule ".editor-toolbar" uses literal spacing 7, 10, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 475 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6365` | Rule ".small-tabs > button" uses literal spacing 5, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 476 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6387` | Rule ".edit-segment textarea" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 477 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6392` | Rule ".editor-footer" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 478 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6396` | Rule ".source-save-bar" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 479 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6406` | Rule ".options-panel" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 480 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6412` | Rule ".dialog" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 481 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6454` | Rule ".guide-top-actions" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 482 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6458` | Rule "  .export-dropdown > .button" uses literal spacing 7, 9, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 483 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6482` | Rule ".guide-eyebrow" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 484 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6497` | Rule ".guide-source-line" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 485 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6504` | Rule ".guide-mode-banner" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 486 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6510` | Rule ".guide-mode-banner > .provider-dot" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 487 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6516` | Rule ".guide-mode-banner > details" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 488 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6527` | Rule ".workspace-grid" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 489 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6531` | Rule ".mobile-guide-nav" uses literal spacing 7, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 490 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6538` | Rule ".guide-reading" uses literal spacing 22, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 491 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6543` | Rule ".reading-heading" uses literal spacing 19, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 492 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6548` | Rule ".reading-heading h2" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 493 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6587` | Rule ".learning-item + .learning-item" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 494 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6591` | Rule ".source-refs" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 495 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6594` | Rule "  .source-refs > button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 496 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6599` | Rule ".section-takeaways .learning-item" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 497 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6621` | Rule ".continue-learning" uses literal spacing 17, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 498 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6628` | Rule ".continue-learning button" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 499 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6632` | Rule ".reading-footer" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 500 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6639` | Rule ".source-reader-toolbar" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 501 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6646` | Rule ".source-reader-toolbar > .button" uses literal spacing 7, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 502 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6651` | Rule ".source-passage" uses literal spacing 9, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 503 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6678` | Rule ".processing-view" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 504 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6690` | Rule ".processing-status" uses literal spacing 19, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 505 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6696` | Rule ".regeneration-status" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 506 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6704` | Rule ".learning-section-intro" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 507 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6718` | Rule ".quiz-meter" uses literal spacing 10, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 508 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6728` | Rule ".quiz-question > legend" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 509 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6739` | Rule ".quiz-options > label" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 510 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6745` | Rule ".quiz-submit" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 511 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6753` | Rule ".quiz-result-banner" uses literal spacing 14, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 512 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6767` | Rule ".quiz-result-banner > .button" uses literal spacing 47px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 513 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6771` | Rule ".question-review" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 514 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6795` | Rule ".study-card" uses literal spacing 22, 18, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 515 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6811` | Rule ".study-card-icon" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 516 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6816` | Rule ".study-card-content" uses literal spacing 20, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 517 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6825` | Rule ".study-card-bottom" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 518 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6832` | Rule ".card-rating > p > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 519 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6837` | Rule ".card-rating > div:not(.spinner-wrap)" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 520 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6840` | Rule ".card-rating > div > button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 521 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6850` | Rule ".study-navigation" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 522 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6876` | Rule ".flashcard-page-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 523 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6885` | Rule ".study-numbers" uses literal spacing 35, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 524 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6897` | Rule ".guest-banner" uses literal spacing 15, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 525 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6907` | Rule ".guest-banner > .text-button" uses literal spacing 46px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 526 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6921` | Rule ".library-toolbar" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 527 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6929` | Rule ".library-filters" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 528 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6935` | Rule ".library-filters select" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 529 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6956` | Rule ".library-tags" uses literal spacing 6, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 530 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6960` | Rule ".tag-filter" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 531 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6967` | Rule ".library-card" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 532 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6988` | Rule ".library-retention" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 533 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6993` | Rule ".library-results.list .library-card" uses literal spacing 13, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 534 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6999` | Rule ".library-results.list .library-card-top" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 535 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7021` | Rule ".empty-state" uses literal spacing 45, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 536 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7038` | Rule ".settings-section" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 537 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7041` | Rule ".settings-section-heading" uses literal spacing 10, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 538 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7058` | Rule ".theme-option" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 539 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7065` | Rule ".theme-miniature > div" uses literal spacing 9, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 540 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7089` | Rule ".settings-save" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 541 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7097` | Rule ".integration-row" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 542 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7122` | Rule ".configuration-note" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 543 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7131` | Rule ".account-settings-callout" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 544 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7142` | Rule ".signed-in-row" uses literal spacing 13, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 545 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7170` | Rule ".data-actions" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 546 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7178` | Rule ".help-journey" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 547 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7193` | Rule ".help-journey h2" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 548 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7206` | Rule ".help-side-panel" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 549 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7226` | Rule ".landing-header" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 550 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7238` | Rule ".landing-header > div" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 551 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7241` | Rule ".landing-header > div > .button" uses literal spacing 9, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 552 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7249` | Rule ".landing main" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 553 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7252` | Rule ".landing-hero" uses literal spacing 45px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 554 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7255` | Rule ".landing-eyebrow" uses literal spacing 6, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 555 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7264` | Rule ".landing-hero h1" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 556 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7280` | Rule ".landing-hero .button" uses literal spacing 11, 13, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 557 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7285` | Rule ".landing-hero > .button-row" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 558 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7289` | Rule ".landing-no-account" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 559 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7293` | Rule ".landing-flow" uses literal spacing 15, 36px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 560 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7299` | Rule ".landing-flow > div" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 561 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7342` | Rule ".landing-section" uses literal spacing 38, 42px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 562 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7349` | Rule ".landing-section h2" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 563 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7358` | Rule ".landing-features" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 564 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7377` | Rule ".landing-features p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 565 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7381` | Rule ".landing-example" uses literal spacing 22, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 566 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7402` | Rule ".example-guide" uses literal spacing 18, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 567 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7449` | Rule ".landing-cta" uses literal spacing 45, 50px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 568 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7462` | Rule ".landing-footer" uses literal spacing 23, 20, 29, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 569 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7474` | Rule ".library-results.grid" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 570 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7481` | Rule ".guide-top-actions" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 571 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7522` | Rule ".example-button" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 572 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7534` | Rule ".guide-reading" uses literal spacing 20, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 573 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7543` | Rule ".section-controls" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 574 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7558` | Rule ".theme-option" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 575 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7571` | Rule ".topbar-start .breadcrumbs" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 576 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7602` | Rule ".empty-state" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 577 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7729` | Rule ".library-invitation > a" uses literal spacing 45px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |

## companies/tamuzi/tutorspring

Root: `companies/tamuzi/tutorspring/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/assetwatch

Root: `companies/velaqori/assetwatch/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/chessscope

Root: `companies/velaqori/chessscope/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/circuitlab-calc

Root: `companies/velaqori/circuitlab-calc/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/dependsecure

Root: `companies/velaqori/dependsecure/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/fileguard

Root: `companies/velaqori/fileguard/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/frontpage

Root: `companies/velaqori/frontpage/frontend/src` — 8 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/velaqori/frontpage/frontend/src/styles/app.css:65` | Rule ".segmented" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 2 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/velaqori/frontpage/frontend/src/styles/app.css:104` | Rule ".dialog" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 3 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/velaqori/frontpage/frontend/src/styles/app.css:114` | Rule ".palette-list" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 4 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/velaqori/frontpage/frontend/src/styles/app.css:132` | Rule ".sidebar-scroll" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 5 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/velaqori/frontpage/frontend/src/styles/app.css:236` | Rule ".reader-scroll" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 6 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/velaqori/frontpage/frontend/src/styles/app.css:252` | Rule ".prose pre" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 7 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/velaqori/frontpage/frontend/src/styles/app.css:255` | Rule ".prose table" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 8 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/velaqori/frontpage/frontend/src/styles/app.css:331` | Rule ".table-wrap" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |

## companies/velaqori/hashsight

Root: `companies/velaqori/hashsight/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/incidentflow

Root: `companies/velaqori/incidentflow/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/netscope

Root: `companies/velaqori/netscope/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/phishlens

Root: `companies/velaqori/phishlens/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/secops-dash

Root: `companies/velaqori/secops-dash/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/securecode-workbench

Root: `companies/velaqori/securecode-workbench/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/sentinelcore

Root: `companies/velaqori/sentinelcore/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/sentinellog

Root: `companies/velaqori/sentinellog/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/threatintel-desk

Root: `companies/velaqori/threatintel-desk/frontend/src` — 0 findings.

No findings — every static detector passed.

## Triage decisions and deferred findings

- **Blocking findings:** all discovered UI targets are in the strict gate. Any remaining critical finding fails CI; there is no temporary product-wide exclusion list.
- **High-confidence findings:** the independent repository gate fails on any high-confidence finding, including minor-severity items. Remaining medium/low-confidence review cues require a contextual browser or human assessment and a location-pinned triage record.
- **Deferred `TOKEN-SPACING-01`:** minor scale deviations remain visible in the detailed report. Changes are batched by product and token family, and are accepted only after responsive visual-regression review; no blind mass replacement is applied.
- **Review cues `A11Y-SCROLL-01`:** low-confidence overflow cues require browser verification of rendered overflow and keyboard reachability. The pinned location inventory in `repoScan.test.ts` fails when a new unreviewed cue appears.

| Frontend | Location | Off-scale values |
| --- | --- | --- |
| Company platform (Next.js) | `company-platform/src/app/openjarvis/page.tsx:113` | px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:86` | 20px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:96` | 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:135` | 10px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:143` | 7, 6, 11px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:188` | 30, 56px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:202` | 18, 20px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:253` | 10px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:309` | 13, 20px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:333` | 18, 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:354` | 18px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:373` | 26px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:408` | 30px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:415` | 20px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:430` | 10px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:447` | 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:453` | 20px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:475` | 6, 22, 5px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:524` | 10px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:540` | 10px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:563` | 26, 20px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:569` | 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:579` | 10px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:608` | 9px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:619` | 22px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:631` | 10px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:639` | 18px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:672` | 5, 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:719` | 13, 15px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:739` | 18, 15px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:767` | 18, 28px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:829` | 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:853` | 22px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:875` | 13, 15px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:898` | 5px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:913` | 10px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:944` | 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:951` | 13, 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:962` | 15px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1014` | 10px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1043` | 9, 18px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1051` | 11px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1102` | 18, 14, 34px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1112` | 10px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1119` | 14, 18px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1126` | 17px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1154` | 18px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1179` | 18px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1211` | 10px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1233` | 7px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1267` | 20px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1285` | 5px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1309` | 11px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1318` | 7px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1335` | 17px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1351` | 18px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1358` | 9px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1387` | 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1404` | 15px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1424` | 15, 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1437` | 11px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1445` | 10, 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1457` | 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1502` | 18px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1525` | 5px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1560` | 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1564` | 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1571` | 6, 9px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1581` | 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1586` | 9px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1604` | 20px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1611` | 14px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1618` | px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1642` | 22px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1652` | 18px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1703` | 18px |
| Vocal separator web app | `vocal-separator/web/src/styles.css:1725` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:156` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:206` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:216` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:229` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:264` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:272` | 9, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:311` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:322` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:363` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:370` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:399` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:403` | 5, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:437` | 10, 13, 15, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:470` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:477` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:485` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:490` | 11, 55px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:499` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:557` | 10, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:580` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:591` | 28, 22, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:594` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:638` | 9, 20, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:670` | 18, 27, 10, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:696` | 30, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:704` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:707` | 11, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:740` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:755` | 20, 19, 23, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:768` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:777` | 7, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:783` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:797` | 18, 19, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:802` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:855` | 15, 37px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:869` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:875` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:895` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:898` | 6, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:928` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:947` | 38px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:950` | 34, 42, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:956` | 25, 5, 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:963` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:971` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:977` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:989` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:995` | 26, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1005` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1015` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1021` | 15, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1032` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1064` | 9, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1071` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1131` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1148` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1159` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1212` | 5, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1227` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1236` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1244` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1248` | 6, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1288` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1311` | 23, 26, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1318` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1328` | 6, 7, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1348` | 29, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1355` | 9, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1377` | 22, 26, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1381` | 5, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1397` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1428` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1436` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1448` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1454` | 26, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1466` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1485` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1493` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1500` | 15, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1509` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1517` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1525` | 15, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1546` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1570` | 15, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1581` | 14, 17, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1598` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1604` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1647` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1657` | 30, 13, 17, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1687` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1696` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1701` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1740` | 15, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1747` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1763` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1772` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1809` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1821` | 9, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1840` | 9, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1870` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1870` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1891` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1908` | 7, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1919` | 10, 23, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1928` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1931` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1942` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1951` | 7, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1965` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1981` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1981` | 18, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1989` | 14, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2008` | 19, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2020` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2060` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2073` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2079` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2083` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2097` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2100` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2109` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2114` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2120` | 10, 19, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2152` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2158` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2167` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2172` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2176` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2180` | 6, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2184` | 7, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2198` | 5, 6, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2218` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2235` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2235` | 7, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2240` | 5, 10, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2250` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2270` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2287` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2287` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2301` | 13, 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2314` | 14, 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2330` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2333` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2336` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2343` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2348` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2367` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2388` | 9, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2432` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2451` | 18, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2465` | 13, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2482` | 7, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2491` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2502` | 19, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2510` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2517` | 6, 13, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2534` | 20, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2547` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2567` | 27, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2570` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2576` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2592` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2601` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2606` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2613` | 11, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2637` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2658` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2661` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2676` | 28, 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2687` | 14, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2697` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2729` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2738` | 29, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2744` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2753` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2759` | 29, 33px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2768` | 14, 22, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2788` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2810` | 28, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2815` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2821` | 5, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2858` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2865` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2870` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2875` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2879` | 20, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2887` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2887` | 17, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2905` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2913` | 17, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2924` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2924` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2935` | 9, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2950` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2955` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2972` | 18, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2975` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2995` | 6, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3002` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3021` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3029` | 31, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3038` | 7, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3043` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3048` | 10, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3069` | 10, 35, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3081` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3087` | 10, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3102` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3105` | 13, 19, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3137` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3140` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3145` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3151` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3157` | 10, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3169` | 30, 80, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3235` | 23, 30, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3243` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3255` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3266` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3292` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3298` | 10, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3310` | 29, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3315` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3340` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3358` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3403` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3417` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3456` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3464` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3472` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3487` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3492` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3495` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3499` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3504` | 29, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3514` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3534` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3544` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3554` | 13, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3558` | 27, 30, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3588` | 21, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3597` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3613` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3625` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3632` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3642` | 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3649` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3657` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3662` | 9, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3668` | 6, 13, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3710` | 40px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3718` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3741` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3747` | 45, 35px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3757` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3766` | 10, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3782` | 29, 21, 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3800` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3804` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3814` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3819` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3834` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3840` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3850` | 60, 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3858` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3892` | 14, 18, 5, 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3928` | 15, 27, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3936` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3940` | 6, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3955` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3959` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3967` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3981` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4018` | 9, 27, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4040` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4063` | 7, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4075` | 5, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4092` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4097` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4116` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4127` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4140` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4145` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4168` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4189` | 7, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4217` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4222` | 20, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4252` | 6, 19, 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4271` | 33px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4278` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4298` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4304` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4308` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4323` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4334` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4358` | 10, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4370` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4399` | 6, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4413` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4419` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4431` | 19, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4441` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4470` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4480` | 9, 13, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4495` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4509` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4543` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4550` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4558` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4565` | 19, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4581` | 25, 30, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4587` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4590` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4601` | 34px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4604` | 37, 31px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4611` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4620` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4624` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4641` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4647` | 22, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4651` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4659` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4665` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4680` | 9, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4695` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4700` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4710` | 40, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4721` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4731` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4736` | 36px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4741` | 69, 60px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4746` | 7, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4759` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4774` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4777` | 13, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4781` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4790` | 55px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4797` | 28, 17, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4813` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4838` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4858` | 6, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4864` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4874` | 5, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4893` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4904` | 39, 46px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4911` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4920` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4926` | 70, 46px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4947` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4950` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4965` | 9, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5001` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5010` | 14, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5020` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5026` | 13, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5035` | 17, 43, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5054` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5059` | 65, 75px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5063` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5073` | 25, 13, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5077` | 26, 36, 35, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5102` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5112` | 40px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5115` | 40px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5127` | 27, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5131` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5135` | 38px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5140` | 22, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5144` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5147` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5154` | 5, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5160` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5168` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5179` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5182` | 14, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5190` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5193` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5209` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5238` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5241` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5260` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5264` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5272` | 25, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5278` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5282` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5288` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5295` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5298` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5311` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5320` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5327` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5330` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5334` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5337` | 40, 35px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5357` | 13, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5367` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5375` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5385` | 15, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5398` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5407` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5410` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5419` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5434` | 60px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5438` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5444` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5485` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5489` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5499` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5522` | 23, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5546` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5553` | 29, 28, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5568` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5586` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5597` | 30, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5607` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5619` | 53px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5624` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5669` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5676` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5694` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5701` | 27, 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5717` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5728` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5736` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5745` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5752` | 27, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5771` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5778` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5783` | 21, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5801` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5816` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5825` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5832` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5864` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5873` | 29, 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5901` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5913` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5942` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5945` | 25, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5951` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5959` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5977` | 18, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5987` | 20, 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5999` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6010` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6015` | 5, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6025` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6028` | 10, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6035` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6049` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6055` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6071` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6076` | 11, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6092` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6116` | 20, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6142` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6146` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6172` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6180` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6191` | 28, 11, 17, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6207` | 45, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6223` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6236` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6243` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6265` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6270` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6285` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6299` | 22, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6313` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6328` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6331` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6345` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6354` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6361` | 7, 10, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6365` | 5, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6387` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6392` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6396` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6406` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6412` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6454` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6458` | 7, 9, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6482` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6497` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6504` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6510` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6516` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6527` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6531` | 7, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6538` | 22, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6543` | 19, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6548` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6587` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6591` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6594` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6599` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6621` | 17, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6628` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6632` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6639` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6646` | 7, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6651` | 9, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6678` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6690` | 19, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6696` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6704` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6718` | 10, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6728` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6739` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6745` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6753` | 14, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6767` | 47px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6771` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6795` | 22, 18, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6811` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6816` | 20, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6825` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6832` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6837` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6840` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6850` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6876` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6885` | 35, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6897` | 15, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6907` | 46px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6921` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6929` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6935` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6956` | 6, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6960` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6967` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6988` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6993` | 13, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6999` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7021` | 45, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7038` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7041` | 10, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7058` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7065` | 9, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7089` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7097` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7122` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7131` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7142` | 13, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7170` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7178` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7193` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7206` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7226` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7238` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7241` | 9, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7249` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7252` | 45px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7255` | 6, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7264` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7280` | 11, 13, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7285` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7289` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7293` | 15, 36px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7299` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7342` | 38, 42px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7349` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7358` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7377` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7381` | 22, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7402` | 18, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7449` | 45, 50px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7462` | 23, 20, 29, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7474` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7481` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7522` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7534` | 20, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7543` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7558` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7571` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7602` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7729` | 45px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:65` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:104` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:114` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:132` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:236` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:252` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:255` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:331` | px |

## Remediation contract

Every finding resolves through the engine rule catalog: the rule statement, impacted users, remediation steps and verification procedure are available from `/ux-engine` and `src/features/ux-engine/rules.ts`. Re-run this scan after fixes to confirm the finding disappears.
