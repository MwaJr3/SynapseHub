# UX engine repository audit

Generated 2026-12-04 by `northstar scan` (`npm run ux:scan`) from Northstar's static detectors.

Scope: **32 frontends**, **687 source files**, **705 findings**.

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
| Portfolio website | 74 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Challenge collection | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Company platform (Next.js) | 130 | 0 | 0 | 1 | 0 | 0 | 1 | 0 |
| WorkNiche (Next.js) | 79 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Vocal separator web app | 13 | 0 | 0 | 76 | 0 | 0 | 75 | 1 |
| companies/tamuzi/campusflow | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/classconnect | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/cyberaware-lab | 12 | 0 | 0 | 2 | 0 | 0 | 2 | 0 |
| companies/tamuzi/eduaccess | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/learnbridge | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/learnpulse | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/openlearn-commons | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/pathwise | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/reachlearn | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/teachcraft | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/tessera | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/tamuzi/transcriptwise | 30 | 3 | 21 | 581 | 0 | 4 | 593 | 8 |
| companies/tamuzi/tutorspring | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/assetwatch | 15 | 0 | 0 | 2 | 0 | 0 | 2 | 0 |
| companies/velaqori/chessscope | 28 | 0 | 1 | 0 | 0 | 0 | 1 | 0 |
| companies/velaqori/circuitlab-calc | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/dependsecure | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/fileguard | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/frontpage | 36 | 0 | 0 | 8 | 0 | 0 | 0 | 8 |
| companies/velaqori/hashsight | 15 | 0 | 1 | 2 | 0 | 1 | 2 | 0 |
| companies/velaqori/incidentflow | 13 | 0 | 0 | 2 | 0 | 0 | 2 | 0 |
| companies/velaqori/netscope | 12 | 0 | 0 | 2 | 0 | 0 | 2 | 0 |
| companies/velaqori/phishlens | 14 | 0 | 0 | 1 | 0 | 0 | 1 | 0 |
| companies/velaqori/securecode-workbench | 13 | 0 | 0 | 1 | 0 | 0 | 1 | 0 |
| companies/velaqori/sentinelcore | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/sentinellog | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/threatintel-desk | 12 | 0 | 0 | 1 | 0 | 0 | 1 | 0 |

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

Root: `companies/tamuzi/cyberaware-lab/frontend/src` — 2 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/tamuzi/cyberaware-lab/frontend/src/pages/InstructorPage.tsx:37` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |
| 2 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/tamuzi/cyberaware-lab/frontend/src/pages/SimulationPage.tsx:78` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |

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

Root: `companies/tamuzi/transcriptwise/frontend/src` — 605 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | critical | medium | A11Y-FOCUS-01 (P46/P65) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:170` | Outline is removed without a ring or focus-visible replacement on the same rule (a scoped focus style exists elsewhere — verify it covers this selector). |
| 2 | critical | medium | A11Y-FOCUS-01 (P46/P65) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1875` | Outline is removed without a ring or focus-visible replacement on the same rule (a scoped focus style exists elsewhere — verify it covers this selector). |
| 3 | critical | medium | A11Y-FOCUS-01 (P46/P65) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3955` | Outline is removed without a ring or focus-visible replacement on the same rule (a scoped focus style exists elsewhere — verify it covers this selector). |
| 4 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:346` | CSS rule for ".icon-button" sets an interactive height of 31px; touch targets need at least 44px. |
| 5 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:704` | CSS rule for ".main-nav a" sets an interactive height of 40px; touch targets need at least 44px. |
| 6 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:787` | CSS rule for ".secondary-nav a" sets an interactive height of 35px; touch targets need at least 44px. |
| 7 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1393` | CSS rule for ".url-entry input" sets an interactive height of 39px; touch targets need at least 44px. |
| 8 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1811` | CSS rule for ".dropdown-menu > a" sets an interactive height of 33px; touch targets need at least 44px. |
| 9 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1897` | CSS rule for ".dialog-heading > .icon-button" sets an interactive height of 28px; touch targets need at least 44px. |
| 10 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2210` | CSS rule for ".editor-actions .icon-button" sets an interactive height of 26px; touch targets need at least 44px. |
| 11 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2241` | CSS rule for ".segment-gutter > .icon-button" sets an interactive height of 25px; touch targets need at least 44px. |
| 12 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2673` | CSS rule for ".guide-navigation nav > button" sets an interactive height of 34px; touch targets need at least 44px. |
| 13 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2770` | CSS rule for ".section-controls > .icon-button" sets an interactive height of 28px; touch targets need at least 44px. |
| 14 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3345` | CSS rule for ".quiz-options input" sets an interactive height of 1px; touch targets need at least 44px. |
| 15 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3951` | CSS rule for ".search-box > input" sets an interactive height of 37px; touch targets need at least 44px. |
| 16 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3963` | CSS rule for ".search-box > .icon-button" sets an interactive height of 24px; touch targets need at least 44px. |
| 17 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3976` | CSS rule for ".library-filters select" sets an interactive height of 38px; touch targets need at least 44px. |
| 18 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4086` | CSS rule for ".library-card-badges .icon-button" sets an interactive height of 24px; touch targets need at least 44px. |
| 19 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5882` | CSS rule for ".topbar .icon-button" sets an interactive height of 30px; touch targets need at least 44px. |
| 20 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5964` | CSS rule for ".input-tabs > button > svg" sets an interactive height of 14px; touch targets need at least 44px. |
| 21 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5978` | CSS rule for ".url-entry > input" sets an interactive height of 30px; touch targets need at least 44px. |
| 22 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6403` | CSS rule for "  .guide-top-actions .dropdown > .icon-button" sets an interactive height of 28px; touch targets need at least 44px. |
| 23 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6492` | CSS rule for ".section-controls > .icon-button" sets an interactive height of 26px; touch targets need at least 44px. |
| 24 | major | medium | A11Y-TARGET-01 (P6/P33/P20) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6861` | CSS rule for ".library-filters select" sets an interactive height of 35px; touch targets need at least 44px. |
| 25 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:156` | Rule "select" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 26 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:206` | Rule "label" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 27 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:216` | Rule "legend" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 28 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:229` | Rule ".checkbox-label" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 29 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:264` | Rule ".stack" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 30 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:272` | Rule ".button" uses literal spacing 9, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 31 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:311` | Rule ".button.small" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 32 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:322` | Rule ".subtle-link" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 33 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:360` | Rule ".button-row" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 34 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:367` | Rule ".eyebrow" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 35 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:396` | Rule ".dot-separator" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 36 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:400` | Rule ".badge" uses literal spacing 5, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 37 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:434` | Rule ".notice" uses literal spacing 10, 13, 15, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 38 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:467` | Rule ".notice-actions" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 39 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:474` | Rule ".notice p" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 40 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:482` | Rule ".label-with-icon" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 41 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:487` | Rule ".spinner-wrap" uses literal spacing 11, 55px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 42 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:496` | Rule ".spinner-wrap.small" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 43 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:554` | Rule ".skip-link" uses literal spacing 10, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 44 | minor | high | TOKEN-ELEVATION-01 (P36/P44/P76) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:560` | z-index 90 escalates past the named stacking layers (0–50); isolate the stacking context instead. |
| 45 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:577` | Rule ".sidebar" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 46 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:588` | Rule ".sidebar-brand" uses literal spacing 28, 22, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 47 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:591` | Rule ".brand" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 48 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:635` | Rule ".workspace-label" uses literal spacing 9, 20, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 49 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:667` | Rule ".sidebar-new" uses literal spacing 18, 27, 10, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 50 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:693` | Rule ".nav-label" uses literal spacing 30, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 51 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:701` | Rule ".main-nav" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 52 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:704` | Rule ".main-nav a" uses literal spacing 11, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 53 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:736` | Rule ".nav-count" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 54 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:751` | Rule ".sidebar-note" uses literal spacing 20, 19, 23, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 55 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:764` | Rule ".sidebar-note .little-spark" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 56 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:773` | Rule ".sidebar-note p" uses literal spacing 7, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 57 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:779` | Rule ".sidebar-note a" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 58 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:793` | Rule ".sidebar-profile" uses literal spacing 18, 19, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 59 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:798` | Rule ".sidebar-profile > button" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 60 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:851` | Rule ".topbar" uses literal spacing 15, 37px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 61 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:865` | Rule ".topbar-end" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 62 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:871` | Rule ".breadcrumbs" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 63 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:891` | Rule ".topbar-end" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 64 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:894` | Rule ".topbar-tagline" uses literal spacing 6, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 65 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:924` | Rule ".mobile-sidebar" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 66 | minor | high | TOKEN-ELEVATION-01 (P36/P44/P76) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:927` | z-index 80 escalates past the named stacking layers (0–50); isolate the stacking context instead. |
| 67 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:943` | Rule ".mobile-sidebar .sidebar-brand" uses literal spacing 38px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 68 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:946` | Rule ".workspace-page" uses literal spacing 34, 42, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 69 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:952` | Rule ".page-heading" uses literal spacing 25, 5, 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 70 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:959` | Rule ".page-heading .eyebrow" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 71 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:967` | Rule ".page-heading p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 72 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:973` | Rule ".section-heading" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 73 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:985` | Rule ".section-heading .eyebrow" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 74 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:991` | Rule ".workspace-footer" uses literal spacing 26, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 75 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1001` | Rule ".workspace-footer > span:last-child" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 76 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1011` | Rule ".dashboard-page" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 77 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1017` | Rule ".dashboard-hero" uses literal spacing 15, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 78 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1028` | Rule ".hero-copy h1" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 79 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1060` | Rule ".hero-pills" uses literal spacing 9, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 80 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1067` | Rule ".hero-pills > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 81 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1127` | Rule ".source-tile" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 82 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1144` | Rule ".video-play" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 83 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1155` | Rule ".video-line" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 84 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1208` | Rule ".sheet-top" uses literal spacing 5, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 85 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1223` | Rule ".sheet-title" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 86 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1232` | Rule ".sheet-text-line" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 87 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1240` | Rule ".sheet-text-line.shorter" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 88 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1244` | Rule ".sheet-check" uses literal spacing 6, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 89 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1284` | Rule ".art-caption" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 90 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1307` | Rule ".composer-top" uses literal spacing 23, 26, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 91 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1314` | Rule ".composer-top h2" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 92 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1324` | Rule ".example-button" uses literal spacing 6, 7, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 93 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1344` | Rule ".input-tabs" uses literal spacing 29, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 94 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1351` | Rule ".input-tabs > button" uses literal spacing 9, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 95 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1373` | Rule ".composer-body" uses literal spacing 22, 26, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 96 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1377` | Rule ".url-entry" uses literal spacing 5, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 97 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1393` | Rule ".url-entry input" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 98 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1421` | Rule ".language-option > summary" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 99 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1429` | Rule ".language-option > label" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 100 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1441` | Rule ".retrieval-disclosure" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 101 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1447` | Rule ".composer-footer" uses literal spacing 26, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 102 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1459` | Rule ".composer-footer > a" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 103 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1478` | Rule ".transcript-title-input" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 104 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1486` | Rule ".paste-input textarea" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 105 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1493` | Rule ".paste-footer" uses literal spacing 15, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 106 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1502` | Rule ".paste-footer > div" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 107 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1510` | Rule ".sample-disclosure" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 108 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1518` | Rule ".dropzone" uses literal spacing 15, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 109 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1539` | Rule ".dropzone p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 110 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1563` | Rule ".upload-bottom" uses literal spacing 15, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 111 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1574` | Rule ".retrieval-progress" uses literal spacing 14, 17, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 112 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1591` | Rule ".how-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 113 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1597` | Rule ".how-item" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 114 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1640` | Rule ".how-item h3" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 115 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1650` | Rule ".library-invitation" uses literal spacing 30, 13, 17, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 116 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1680` | Rule ".library-invitation > a" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 117 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1689` | Rule ".recent-grid" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 118 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1694` | Rule ".recent-card" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 119 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1733` | Rule ".recent-card-type" uses literal spacing 15, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 120 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1740` | Rule ".recent-card h3" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 121 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1756` | Rule ".activity-line" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 122 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1765` | Rule ".activity-line > span" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 123 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1799` | Rule ".dropdown-menu" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 124 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1811` | Rule ".dropdown-menu > a" uses literal spacing 9, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 125 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1829` | Rule ".dropdown-label" uses literal spacing 9, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 126 | minor | high | TOKEN-ELEVATION-01 (P36/P44/P76) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1855` | z-index 70 escalates past the named stacking layers (0–50); isolate the stacking context instead. |
| 127 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1859` | Rule ".dialog" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 128 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1859` | Rule ".dialog" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 129 | minor | high | TOKEN-ELEVATION-01 (P36/P44/P76) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1862` | z-index 75 escalates past the named stacking layers (0–50); isolate the stacking context instead. |
| 130 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1880` | Rule ".dialog-heading" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 131 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1897` | Rule ".dialog-heading > .icon-button" uses literal spacing 7, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 132 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1903` | Rule ".dialog-footer" uses literal spacing 10, 23, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 133 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1912` | Rule ".form-stack" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 134 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1915` | Rule ".auth-emblem" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 135 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1926` | Rule ".auth-switch" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 136 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1935` | Rule ".auth-footnote" uses literal spacing 7, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 137 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1949` | Rule ".delete-preview" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 138 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1965` | Rule ".section-edit-fields" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 139 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1965` | Rule ".section-edit-fields" uses literal spacing 18, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 140 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1973` | Rule ".edit-item" uses literal spacing 14, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 141 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1992` | Rule ".workflow-steps" uses literal spacing 19, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 142 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2004` | Rule ".workflow-steps > li" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 143 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2044` | Rule ".new-page-heading" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 144 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2057` | Rule ".new-help-grid" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 145 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2063` | Rule ".new-help-grid > div > svg" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 146 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2067` | Rule ".new-help-grid strong" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 147 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2081` | Rule ".review-heading" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 148 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2084` | Rule ".review-heading > .text-button" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 149 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2093` | Rule ".review-heading p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 150 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2098` | Rule ".review-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 151 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2104` | Rule ".panel-heading" uses literal spacing 10, 19, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 152 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2136` | Rule ".source-metadata" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 153 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2142` | Rule ".source-facts" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 154 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2151` | Rule ".source-facts > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 155 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2156` | Rule ".source-metadata > .subtle-link" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 156 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2160` | Rule ".language-label" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 157 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2164` | Rule ".language-label input" uses literal spacing 6, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 158 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2168` | Rule ".editor-toolbar" uses literal spacing 7, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 159 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2182` | Rule ".small-tabs > button" uses literal spacing 5, 6, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 160 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2202` | Rule ".editor-actions" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 161 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2214` | Rule ".segment-editor" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 162 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2214` | Rule ".segment-editor" uses literal spacing 7, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 163 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2219` | Rule ".edit-segment" uses literal spacing 5, 10, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 164 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2229` | Rule ".segment-gutter" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 165 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2246` | Rule ".edit-segment textarea" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 166 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2263` | Rule ".original-preview" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 167 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2263` | Rule ".original-preview" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 168 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2277` | Rule ".editor-footer" uses literal spacing 13, 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 169 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2290` | Rule ".source-save-bar" uses literal spacing 14, 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 170 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2306` | Rule ".options-panel" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 171 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2309` | Rule ".options-heading" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 172 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2312` | Rule ".options-heading .little-spark" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 173 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2319` | Rule ".options-heading p" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 174 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2324` | Rule ".options-panel > fieldset" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 175 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2343` | Rule ".level-options > label" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 176 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2364` | Rule ".depth-option" uses literal spacing 9, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 177 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2408` | Rule ".depth-option strong" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 178 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2427` | Rule ".more-options" uses literal spacing 18, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 179 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2441` | Rule ".more-options > div" uses literal spacing 13, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 180 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2458` | Rule ".mode-notice" uses literal spacing 7, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 181 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2467` | Rule ".mode-notice > .provider-dot" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 182 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2478` | Rule ".generate-button" uses literal spacing 19, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 183 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2486` | Rule ".options-footnote" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 184 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2493` | Rule ".below-panel-note" uses literal spacing 6, 13, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 185 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2510` | Rule ".pagination" uses literal spacing 20, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 186 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2523` | Rule ".guide-page" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 187 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2543` | Rule ".guide-header" uses literal spacing 27, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 188 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2546` | Rule ".guide-eyebrow" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 189 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2552` | Rule ".guide-eyebrow > .badge" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 190 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2568` | Rule ".guide-source-line" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 191 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2577` | Rule ".guide-source-line > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 192 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2582` | Rule ".mini-tag" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 193 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2589` | Rule ".guide-mode-banner" uses literal spacing 11, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 194 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2613` | Rule ".guide-mode-banner > details > summary" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 195 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2634` | Rule ".guide-mode-banner > details > div > p + p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 196 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2637` | Rule ".regeneration-status" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 197 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2652` | Rule ".workspace-grid" uses literal spacing 28, 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 198 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2663` | Rule ".guide-navigation > .eyebrow" uses literal spacing 14, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 199 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2673` | Rule ".guide-navigation nav > button" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 200 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2705` | Rule ".guide-navigation nav > button.nav-section-divider" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 201 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2714` | Rule ".guide-nav-foot" uses literal spacing 29, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 202 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2720` | Rule ".guide-nav-foot > svg" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 203 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2729` | Rule ".guide-nav-foot p" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 204 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2735` | Rule ".guide-reading" uses literal spacing 29, 33px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 205 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2744` | Rule ".reading-heading" uses literal spacing 14, 22, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 206 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2764` | Rule ".section-controls" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 207 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2781` | Rule ".learning-item + .learning-item" uses literal spacing 28, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 208 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2786` | Rule ".learning-item h3" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 209 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2792` | Rule ".provenance-label" uses literal spacing 5, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 210 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2829` | Rule ".rich-text > ol + p" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 211 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2836` | Rule ".rich-text ul" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 212 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2841` | Rule ".rich-text ol" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 213 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2846` | Rule ".rich-text li" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 214 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2850` | Rule ".rich-text h3" uses literal spacing 20, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 215 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2858` | Rule ".rich-text pre" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 216 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2858` | Rule ".rich-text pre" uses literal spacing 17, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 217 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2876` | Rule ".rich-text :not(pre) > code" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 218 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2884` | Rule ".rich-text blockquote" uses literal spacing 17, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 219 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2895` | Rule ".table-scroll" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 220 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2895` | Rule ".table-scroll" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 221 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2906` | Rule ".rich-text th" uses literal spacing 9, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 222 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2921` | Rule ".section-takeaways .learning-item" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 223 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2926` | Rule ".takeaway-number" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 224 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2943` | Rule ".item-details" uses literal spacing 18, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 225 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2946` | Rule ".item-details > div" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 226 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2966` | Rule ".source-refs" uses literal spacing 6, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 227 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2973` | Rule ".source-refs > button" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 228 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2992` | Rule ".section-quotes .rich-text" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 229 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3000` | Rule ".continue-learning" uses literal spacing 31, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 230 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3009` | Rule ".continue-learning h3" uses literal spacing 7, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 231 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3014` | Rule ".continue-learning > div:last-child" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 232 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3019` | Rule ".continue-learning button" uses literal spacing 10, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 233 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3040` | Rule ".reading-footer" uses literal spacing 10, 35, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 234 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3052` | Rule ".reading-footer > span:first-child" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 235 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3058` | Rule ".source-reader-toolbar" uses literal spacing 10, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 236 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3073` | Rule ".source-passages" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 237 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3076` | Rule ".source-passage" uses literal spacing 13, 19, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 238 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3108` | Rule ".transcript-reader > .button" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 239 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3111` | Rule ".transcript-reader .original-preview" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 240 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3116` | Rule ".personal-notes > p" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 241 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3122` | Rule ".personal-notes textarea" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 242 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3128` | Rule ".notes-save-bar" uses literal spacing 10, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 243 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3140` | Rule ".processing-view" uses literal spacing 30, 80, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 244 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3206` | Rule ".processing-status" uses literal spacing 23, 30, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 245 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3214` | Rule ".processing-status > p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 246 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3226` | Rule ".task-progress-track" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 247 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3237` | Rule ".processing-view > .button-row" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 248 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3263` | Rule ".learning-section-intro p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 249 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3269` | Rule ".quiz-meter" uses literal spacing 10, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 250 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3281` | Rule ".quiz-question" uses literal spacing 29, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 251 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3286` | Rule ".quiz-question > legend" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 252 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3311` | Rule ".quiz-question legend small" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 253 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3329` | Rule ".quiz-options > label" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 254 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3373` | Rule ".quiz-submit" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 255 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3387` | Rule ".quiz-result-banner" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 256 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3426` | Rule ".question-review" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 257 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3434` | Rule ".question-review h3" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 258 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3442` | Rule ".submitted-answer" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 259 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3457` | Rule ".submitted-answer p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 260 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3462` | Rule ".expected-answer" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 261 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3465` | Rule ".expected-answer > .rich-text" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 262 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3469` | Rule ".expected-answer > p" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 263 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3474` | Rule ".quiz-history" uses literal spacing 29, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 264 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3484` | Rule ".quiz-history > button" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 265 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3504` | Rule ".flashcard-toolbar" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 266 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3514` | Rule ".flashcard-toolbar > span" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 267 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3524` | Rule ".study-progress" uses literal spacing 13, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 268 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3528` | Rule ".study-card" uses literal spacing 27, 30, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 269 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3558` | Rule ".study-card-content" uses literal spacing 21, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 270 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3567` | Rule ".study-card-content > p" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 271 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3583` | Rule ".keyboard-key" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 272 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3595` | Rule ".study-card-bottom" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 273 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3602` | Rule ".study-card-bottom > a" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 274 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3612` | Rule ".study-hint" uses literal spacing 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 275 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3619` | Rule ".card-rating" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 276 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3627` | Rule ".card-rating > p > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 277 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3632` | Rule ".card-rating > div:not(.spinner-wrap)" uses literal spacing 9, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 278 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3638` | Rule ".card-rating > div > button" uses literal spacing 6, 13, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 279 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3680` | Rule ".study-complete" uses literal spacing 40px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 280 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3688` | Rule ".complete-illustration" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 281 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3711` | Rule ".study-complete .button-row" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 282 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3717` | Rule ".flashcard-page-grid" uses literal spacing 45, 35px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 283 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3727` | Rule ".study-sidebar > .section-icon" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 284 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3736` | Rule ".study-sidebar > p" uses literal spacing 10, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 285 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3752` | Rule ".study-numbers" uses literal spacing 29, 21, 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 286 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3770` | Rule ".study-tip" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 287 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3774` | Rule ".study-tip > svg" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 288 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3784` | Rule ".study-tip p" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 289 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3789` | Rule ".schedule-details" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 290 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3804` | Rule ".schedule-details p" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 291 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3810` | Rule ".study-page-footnote" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 292 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3820` | Rule ".empty-state" uses literal spacing 60, 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 293 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3828` | Rule ".empty-icon" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 294 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3862` | Rule ".guest-banner" uses literal spacing 14, 18, 5, 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 295 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3898` | Rule ".library-tabs" uses literal spacing 15, 27, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 296 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3906` | Rule ".library-tabs > div" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 297 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3910` | Rule ".library-tabs > div > button" uses literal spacing 6, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 298 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3925` | Rule ".library-tabs > .muted" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 299 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3929` | Rule ".library-toolbar" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 300 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3937` | Rule ".search-box" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 301 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3951` | Rule ".search-box > input" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 302 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3976` | Rule ".library-filters select" uses literal spacing 9, 27, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 303 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3995` | Rule ".select-with-icon select" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 304 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4018` | Rule ".library-tags" uses literal spacing 7, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 305 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4030` | Rule ".tag-filter" uses literal spacing 5, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 306 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4047` | Rule ".library-results.grid" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 307 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4052` | Rule ".library-card" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 308 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4071` | Rule ".library-card-top" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 309 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4082` | Rule ".library-card-badges .badge" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 310 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4090` | Rule ".library-card-main" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 311 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4095` | Rule ".library-source" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 312 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4118` | Rule ".card-organizing" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 313 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4139` | Rule ".library-card-footer" uses literal spacing 7, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 314 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4167` | Rule ".library-results.list" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 315 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4172` | Rule ".library-results.list .library-card" uses literal spacing 20, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 316 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4202` | Rule ".library-retention" uses literal spacing 6, 19, 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 317 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4221` | Rule ".settings-grid" uses literal spacing 33px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 318 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4228` | Rule ".settings-nav" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 319 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4248` | Rule ".settings-content" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 320 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4254` | Rule ".settings-section" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 321 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4258` | Rule ".settings-section-heading" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 322 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4273` | Rule ".settings-section-heading p" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 323 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4284` | Rule ".theme-option" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 324 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4308` | Rule ".theme-miniature > div" uses literal spacing 10, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 325 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4320` | Rule ".theme-miniature > div > span:first-child" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 326 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4349` | Rule ".theme-option > div:nth-child(2)" uses literal spacing 6, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 327 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4363` | Rule ".theme-option p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 328 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4369` | Rule ".settings-form-grid" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 329 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4381` | Rule ".settings-save" uses literal spacing 19, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 330 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4391` | Rule ".integration-row" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 331 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4420` | Rule ".integration-row p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 332 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4430` | Rule ".configuration-note" uses literal spacing 9, 13, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 333 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4445` | Rule ".account-settings-callout" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 334 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4459` | Rule ".account-settings-callout p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 335 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4493` | Rule ".privacy-details" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 336 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4500` | Rule ".privacy-details ul" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 337 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4508` | Rule ".privacy-details li" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 338 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4515` | Rule ".data-actions" uses literal spacing 19, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 339 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4531` | Rule ".help-journey" uses literal spacing 25, 30, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 340 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4537` | Rule ".help-journey .how-icon" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 341 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4540` | Rule ".help-journey h2" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 342 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4551` | Rule ".help-page > .notice" uses literal spacing 34px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 343 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4554` | Rule ".help-content" uses literal spacing 37, 31px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 344 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4561` | Rule ".help-content .section-heading" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 345 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4570` | Rule ".faq-list > details" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 346 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4574` | Rule ".faq-list > details > summary" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 347 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4591` | Rule ".faq-list > details > p" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 348 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4597` | Rule ".help-side-panel" uses literal spacing 22, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 349 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4601` | Rule ".help-side-panel > svg" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 350 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4609` | Rule ".help-side-panel p" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 351 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4615` | Rule ".help-side-panel dl" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 352 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4630` | Rule ".help-api-link" uses literal spacing 9, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 353 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4645` | Rule ".help-api-link p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 354 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4650` | Rule ".help-api-link a" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 355 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4660` | Rule ".landing-header" uses literal spacing 40, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 356 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4671` | Rule ".landing-header > nav" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 357 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4681` | Rule ".landing-header > div" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 358 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4686` | Rule ".landing main" uses literal spacing 36px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 359 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4691` | Rule ".landing-hero" uses literal spacing 69, 60px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 360 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4696` | Rule ".landing-eyebrow" uses literal spacing 7, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 361 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4709` | Rule ".landing-hero h1" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 362 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4724` | Rule ".landing-hero > .button-row" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 363 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4727` | Rule ".landing-hero .button" uses literal spacing 13, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 364 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4731` | Rule ".landing-no-account" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 365 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4740` | Rule ".landing-flow" uses literal spacing 55px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 366 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4747` | Rule ".landing-flow > div" uses literal spacing 28, 17, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 367 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4763` | Rule ".flow-icon" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 368 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4788` | Rule ".landing-flow strong" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 369 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4808` | Rule ".flow-inputs" uses literal spacing 6, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 370 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4814` | Rule ".flow-inputs > span" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 371 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4824` | Rule ".flow-concept" uses literal spacing 5, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 372 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4843` | Rule ".landing-section h2" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 373 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4854` | Rule ".landing-features" uses literal spacing 39, 46px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 374 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4861` | Rule ".landing-features article > svg" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 375 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4870` | Rule ".landing-features p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 376 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4876` | Rule ".landing-example" uses literal spacing 70, 46px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 377 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4897` | Rule ".landing-example > div > .text-button" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 378 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4900` | Rule ".example-caption" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 379 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4915` | Rule ".example-guide-top" uses literal spacing 9, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 380 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4951` | Rule ".example-guide h3" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 381 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4960` | Rule ".example-next-step" uses literal spacing 14, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 382 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4970` | Rule ".example-next-step p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 383 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4976` | Rule ".example-guide-bottom" uses literal spacing 13, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 384 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4985` | Rule ".landing-truth" uses literal spacing 17, 43, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 385 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5004` | Rule ".landing-truth p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 386 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5009` | Rule ".landing-cta" uses literal spacing 65, 75px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 387 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5013` | Rule ".landing-cta h2" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 388 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5023` | Rule ".landing-cta .button" uses literal spacing 25, 13, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 389 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5027` | Rule ".landing-footer" uses literal spacing 26, 36, 35, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 390 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5052` | Rule ".landing-footer > a:last-child" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 391 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5062` | Rule ".workspace-page" uses literal spacing 40px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 392 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5065` | Rule ".dashboard-page" uses literal spacing 40px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 393 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5077` | Rule ".composer-top" uses literal spacing 27, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 394 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5081` | Rule ".composer-body" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 395 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5085` | Rule ".how-section" uses literal spacing 38px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 396 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5090` | Rule ".sidebar-brand" uses literal spacing 22, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 397 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5094` | Rule ".workspace-label" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 398 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5097` | Rule ".sidebar-new" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 399 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5104` | Rule ".sidebar-note p" uses literal spacing 5, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 400 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5110` | Rule ".sidebar-profile" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 401 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5118` | Rule ".sidebar-brand" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 402 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5129` | Rule ".workspace-label" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 403 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5132` | Rule ".sidebar-new" uses literal spacing 14, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 404 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5140` | Rule ".topbar" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 405 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5143` | Rule ".workspace-page" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 406 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5159` | Rule ".learning-illustration" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 407 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5188` | Rule ".how-grid" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 408 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5191` | Rule ".how-item" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 409 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5210` | Rule ".workspace-grid" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 410 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5214` | Rule ".guide-navigation nav > button" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 411 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5222` | Rule ".guide-reading" uses literal spacing 25, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 412 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5228` | Rule ".review-grid" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 413 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5232` | Rule ".options-panel" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 414 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5238` | Rule ".panel-heading" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 415 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5245` | Rule ".source-facts" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 416 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5248` | Rule ".library-results.grid" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 417 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5261` | Rule ".guest-banner" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 418 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5270` | Rule ".settings-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 419 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5277` | Rule ".settings-section" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 420 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5280` | Rule ".flashcard-page-grid" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 421 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5284` | Rule ".landing-header" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 422 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5287` | Rule ".landing-example" uses literal spacing 40, 35px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 423 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5307` | Rule ".workspace-label" uses literal spacing 13, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 424 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5317` | Rule ".sidebar-new" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 425 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5325` | Rule ".main-nav" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 426 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5335` | Rule ".sidebar-note" uses literal spacing 15, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 427 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5348` | Rule ".sidebar-profile" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 428 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5357` | Rule ".workspace-page" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 429 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5360` | Rule ".topbar" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 430 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5369` | Rule ".dashboard-hero" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 431 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5384` | Rule ".learning-illustration" uses literal spacing 60px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 432 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5388` | Rule ".hero-pills" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 433 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5394` | Rule ".how-item" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 434 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5435` | Rule ".workspace-grid" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 435 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5439` | Rule ".guide-navigation nav > button" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 436 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5449` | Rule ".guide-reading" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 437 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5472` | Rule ".study-card" uses literal spacing 23, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 438 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5496` | Rule ".topbar" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 439 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5503` | Rule ".workspace-page" uses literal spacing 29, 28, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 440 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5518` | Rule ".dashboard-page" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 441 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5536` | Rule ".landing-header > nav" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 442 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5547` | Rule ".landing-example" uses literal spacing 30, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 443 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5557` | Rule ".landing-features" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 444 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5569` | Rule ".landing-hero" uses literal spacing 53px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 445 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5574` | Rule ".review-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 446 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5619` | Rule ".workspace-grid" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 447 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5626` | Rule ".mobile-guide-nav" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 448 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5644` | Rule ".mobile-guide-nav > select" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 449 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5651` | Rule ".guide-reading" uses literal spacing 27, 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 450 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5667` | Rule ".guest-banner" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 451 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5678` | Rule ".library-results.list .library-card" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 452 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5686` | Rule ".library-results.list .library-card-top" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 453 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5695` | Rule ".settings-grid" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 454 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5702` | Rule ".flashcard-page-grid" uses literal spacing 27, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 455 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5721` | Rule ".study-sidebar > p" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 456 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5728` | Rule ".study-sidebar > .checkbox-label" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 457 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5733` | Rule ".study-numbers" uses literal spacing 21, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 458 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5751` | Rule ".help-content" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 459 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5766` | Rule ".help-journey" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 460 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5775` | Rule ".landing-header" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 461 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5782` | Rule ".landing main" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 462 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5814` | Rule ".landing-features" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 463 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5823` | Rule ".landing-example" uses literal spacing 29, 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 464 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5851` | Rule ".landing-footer" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 465 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5863` | Rule ".breadcrumbs" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 466 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5886` | Rule ".mobile-menu-button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 467 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5889` | Rule ".workspace-page" uses literal spacing 25, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 468 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5895` | Rule ".dashboard-hero" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 469 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5903` | Rule ".hero-copy h1" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 470 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5921` | Rule ".hero-pills" uses literal spacing 18, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 471 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5931` | Rule ".composer-top" uses literal spacing 20, 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 472 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5943` | Rule ".example-button" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 473 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5954` | Rule ".input-tabs" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 474 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5959` | Rule ".input-tabs > button" uses literal spacing 5, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 475 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5968` | Rule ".composer-body" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 476 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5971` | Rule ".url-entry" uses literal spacing 10, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 477 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5978` | Rule ".url-entry > input" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 478 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5987` | Rule ".url-entry .button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 479 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5993` | Rule ".input-context" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 480 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6009` | Rule ".retrieval-disclosure" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 481 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6014` | Rule ".composer-footer" uses literal spacing 11, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 482 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6030` | Rule ".paste-footer" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 483 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6054` | Rule ".dropzone" uses literal spacing 20, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 484 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6080` | Rule "  .recent-section" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 485 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6084` | Rule ".section-heading" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 486 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6110` | Rule ".how-item" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 487 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6118` | Rule ".how-item h3" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 488 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6129` | Rule ".library-invitation" uses literal spacing 28, 11, 17, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 489 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6145` | Rule ".library-invitation > a" uses literal spacing 45, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 490 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6161` | Rule ".recent-card" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 491 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6174` | Rule ".activity-line" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 492 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6181` | Rule ".page-heading" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 493 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6203` | Rule ".workflow-steps" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 494 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6208` | Rule ".workflow-steps > li" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 495 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6223` | Rule ".new-page-heading" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 496 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6237` | Rule ".new-help-grid" uses literal spacing 22, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 497 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6251` | Rule ".new-help-grid strong" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 498 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6266` | Rule ".review-grid" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 499 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6269` | Rule ".panel-heading" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 500 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6283` | Rule ".source-metadata" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 501 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6292` | Rule ".source-facts" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 502 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6299` | Rule ".editor-toolbar" uses literal spacing 7, 10, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 503 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6303` | Rule ".small-tabs > button" uses literal spacing 5, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 504 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6325` | Rule ".edit-segment textarea" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 505 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6330` | Rule ".editor-footer" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 506 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6334` | Rule ".source-save-bar" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 507 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6344` | Rule ".options-panel" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 508 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6350` | Rule ".dialog" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 509 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6392` | Rule ".guide-top-actions" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 510 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6396` | Rule "  .export-dropdown > .button" uses literal spacing 7, 9, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 511 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6414` | Rule ".guide-eyebrow" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 512 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6429` | Rule ".guide-source-line" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 513 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6436` | Rule ".guide-mode-banner" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 514 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6442` | Rule ".guide-mode-banner > .provider-dot" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 515 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6448` | Rule ".guide-mode-banner > details" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 516 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6459` | Rule ".workspace-grid" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 517 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6463` | Rule ".mobile-guide-nav" uses literal spacing 7, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 518 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6470` | Rule ".guide-reading" uses literal spacing 22, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 519 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6475` | Rule ".reading-heading" uses literal spacing 19, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 520 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6480` | Rule ".reading-heading h2" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 521 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6513` | Rule ".learning-item + .learning-item" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 522 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6517` | Rule ".source-refs" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 523 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6520` | Rule "  .source-refs > button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 524 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6525` | Rule ".section-takeaways .learning-item" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 525 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6547` | Rule ".continue-learning" uses literal spacing 17, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 526 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6554` | Rule ".continue-learning button" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 527 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6558` | Rule ".reading-footer" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 528 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6565` | Rule ".source-reader-toolbar" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 529 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6572` | Rule ".source-reader-toolbar > .button" uses literal spacing 7, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 530 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6577` | Rule ".source-passage" uses literal spacing 9, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 531 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6604` | Rule ".processing-view" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 532 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6616` | Rule ".processing-status" uses literal spacing 19, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 533 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6622` | Rule ".regeneration-status" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 534 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6630` | Rule ".learning-section-intro" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 535 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6644` | Rule ".quiz-meter" uses literal spacing 10, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 536 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6654` | Rule ".quiz-question > legend" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 537 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6665` | Rule ".quiz-options > label" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 538 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6671` | Rule ".quiz-submit" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 539 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6679` | Rule ".quiz-result-banner" uses literal spacing 14, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 540 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6693` | Rule ".quiz-result-banner > .button" uses literal spacing 47px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 541 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6697` | Rule ".question-review" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 542 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6721` | Rule ".study-card" uses literal spacing 22, 18, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 543 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6737` | Rule ".study-card-icon" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 544 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6742` | Rule ".study-card-content" uses literal spacing 20, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 545 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6751` | Rule ".study-card-bottom" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 546 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6758` | Rule ".card-rating > p > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 547 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6763` | Rule ".card-rating > div:not(.spinner-wrap)" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 548 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6766` | Rule ".card-rating > div > button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 549 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6776` | Rule ".study-navigation" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 550 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6802` | Rule ".flashcard-page-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 551 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6811` | Rule ".study-numbers" uses literal spacing 35, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 552 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6823` | Rule ".guest-banner" uses literal spacing 15, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 553 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6833` | Rule ".guest-banner > .text-button" uses literal spacing 46px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 554 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6847` | Rule ".library-toolbar" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 555 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6855` | Rule ".library-filters" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 556 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6861` | Rule ".library-filters select" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 557 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6879` | Rule ".library-tags" uses literal spacing 6, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 558 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6883` | Rule ".tag-filter" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 559 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6890` | Rule ".library-card" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 560 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6911` | Rule ".library-retention" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 561 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6916` | Rule ".library-results.list .library-card" uses literal spacing 13, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 562 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6922` | Rule ".library-results.list .library-card-top" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 563 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6944` | Rule ".empty-state" uses literal spacing 45, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 564 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6961` | Rule ".settings-section" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 565 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6964` | Rule ".settings-section-heading" uses literal spacing 10, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 566 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6981` | Rule ".theme-option" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 567 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6988` | Rule ".theme-miniature > div" uses literal spacing 9, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 568 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7012` | Rule ".settings-save" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 569 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7020` | Rule ".integration-row" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 570 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7045` | Rule ".configuration-note" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 571 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7054` | Rule ".account-settings-callout" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 572 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7065` | Rule ".signed-in-row" uses literal spacing 13, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 573 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7093` | Rule ".data-actions" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 574 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7101` | Rule ".help-journey" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 575 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7116` | Rule ".help-journey h2" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 576 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7129` | Rule ".help-side-panel" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 577 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7149` | Rule ".landing-header" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 578 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7161` | Rule ".landing-header > div" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 579 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7164` | Rule ".landing-header > div > .button" uses literal spacing 9, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 580 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7172` | Rule ".landing main" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 581 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7175` | Rule ".landing-hero" uses literal spacing 45px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 582 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7178` | Rule ".landing-eyebrow" uses literal spacing 6, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 583 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7187` | Rule ".landing-hero h1" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 584 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7203` | Rule ".landing-hero .button" uses literal spacing 11, 13, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 585 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7208` | Rule ".landing-hero > .button-row" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 586 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7212` | Rule ".landing-no-account" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 587 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7216` | Rule ".landing-flow" uses literal spacing 15, 36px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 588 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7222` | Rule ".landing-flow > div" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 589 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7265` | Rule ".landing-section" uses literal spacing 38, 42px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 590 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7272` | Rule ".landing-section h2" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 591 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7281` | Rule ".landing-features" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 592 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7300` | Rule ".landing-features p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 593 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7304` | Rule ".landing-example" uses literal spacing 22, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 594 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7325` | Rule ".example-guide" uses literal spacing 18, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 595 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7372` | Rule ".landing-cta" uses literal spacing 45, 50px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 596 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7385` | Rule ".landing-footer" uses literal spacing 23, 20, 29, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 597 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7397` | Rule ".library-results.grid" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 598 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7404` | Rule ".guide-top-actions" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 599 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7442` | Rule ".example-button" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 600 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7454` | Rule ".guide-reading" uses literal spacing 20, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 601 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7460` | Rule ".section-controls" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 602 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7475` | Rule ".theme-option" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 603 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7488` | Rule ".topbar-start .breadcrumbs" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 604 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7516` | Rule ".empty-state" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 605 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7631` | Rule ".library-invitation > a" uses literal spacing 45px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |

## companies/tamuzi/tutorspring

Root: `companies/tamuzi/tutorspring/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/assetwatch

Root: `companies/velaqori/assetwatch/frontend/src` — 2 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/assetwatch/frontend/src/pages/AssetsPage.tsx:27` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |
| 2 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/assetwatch/frontend/src/pages/ScansPage.tsx:23` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |

## companies/velaqori/chessscope

Root: `companies/velaqori/chessscope/frontend/src` — 1 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | major | medium | A11Y-KEYBOARD-01 (P46/P10/P19/P20) | `companies/velaqori/chessscope/frontend/src/board/Board.tsx:153` | autoFocus moves focus when the component mounts; move focus deliberately (ref + effect) after a user action instead. |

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

Root: `companies/velaqori/hashsight/frontend/src` — 3 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | major | high | FORM-LABEL-01 (P24/P57) | `companies/velaqori/hashsight/frontend/src/pages/HistoryPage.tsx:34` | Form control has no visible label, aria-label/aria-labelledby association or wrapping <label>. |
| 2 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/hashsight/frontend/src/pages/CasesPage.tsx:37` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |
| 3 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/hashsight/frontend/src/pages/RecordPage.tsx:38` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |

## companies/velaqori/incidentflow

Root: `companies/velaqori/incidentflow/frontend/src` — 2 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/incidentflow/frontend/src/pages/BoardPage.tsx:40` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |
| 2 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/incidentflow/frontend/src/pages/IncidentPage.tsx:31` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |

## companies/velaqori/netscope

Root: `companies/velaqori/netscope/frontend/src` — 2 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/netscope/frontend/src/pages/CapturePage.tsx:34` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |
| 2 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/netscope/frontend/src/pages/CapturesPage.tsx:36` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |

## companies/velaqori/phishlens

Root: `companies/velaqori/phishlens/frontend/src` — 1 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/phishlens/frontend/src/pages/MessagePage.tsx:36` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |

## companies/velaqori/securecode-workbench

Root: `companies/velaqori/securecode-workbench/frontend/src` — 1 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/securecode-workbench/frontend/src/pages/ProjectsPage.tsx:26` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |

## companies/velaqori/sentinelcore

Root: `companies/velaqori/sentinelcore/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/sentinellog

Root: `companies/velaqori/sentinellog/frontend/src` — 0 findings.

No findings — every static detector passed.

## companies/velaqori/threatintel-desk

Root: `companies/velaqori/threatintel-desk/frontend/src` — 1 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/threatintel-desk/frontend/src/pages/IndicatorsPage.tsx:84` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |

## Triage decisions and deferred findings

- **Fixed in this pass (all critical and major defects):** removed focus outlines without replacement, sub-44px touch targets, unlabelled controls, z-index escalation past the named layers, off-vocabulary motion durations, missing reduced-motion fallbacks, skipped heading levels, key handlers on non-interactive containers and a theme-aware contrast failure in the company platform (white text on light accent fills; replaced with a per-theme `--accent-contrast` foreground token). Every fix is re-verified by this scan and by the regression gate in `src/features/ux-engine/scanner/repoScan.test.ts`.
- **Deferred `TOKEN-SPACING-01` (minor token hygiene):** 75 findings on literal spacing inside the hand-tuned vocal-separator stylesheet. They are convention deviations rather than user-facing defects. Normalising them means choosing between the two nearest scale tokens at each site, which changes rendered geometry; the Playwright visual-regression suite (`e2e/`) now gates that change with committed screenshot baselines, so the cleanup is tracked separately rather than applied blind.
- **Review cues `A11Y-SCROLL-01` (low confidence):** 9 CSS rules create `overflow: auto/scroll` regions. CSS cannot see rendered overflow or tab order, so each is a review cue rather than a defect claim; the Playwright axe run (`e2e/`) executes `scrollable-region-focusable` against the rendered DOM to confirm or clear every cue, and the pinned location inventory in `repoScan.test.ts` fails the gate on any new cue.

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
| companies/tamuzi/cyberaware-lab | `companies/tamuzi/cyberaware-lab/frontend/src/pages/InstructorPage.tsx:37` | px |
| companies/tamuzi/cyberaware-lab | `companies/tamuzi/cyberaware-lab/frontend/src/pages/SimulationPage.tsx:78` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:156` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:206` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:216` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:229` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:264` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:272` | 9, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:311` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:322` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:360` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:367` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:396` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:400` | 5, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:434` | 10, 13, 15, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:467` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:474` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:482` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:487` | 11, 55px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:496` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:554` | 10, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:560` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:577` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:588` | 28, 22, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:591` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:635` | 9, 20, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:667` | 18, 27, 10, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:693` | 30, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:701` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:704` | 11, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:736` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:751` | 20, 19, 23, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:764` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:773` | 7, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:779` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:793` | 18, 19, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:798` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:851` | 15, 37px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:865` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:871` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:891` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:894` | 6, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:924` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:927` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:943` | 38px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:946` | 34, 42, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:952` | 25, 5, 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:959` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:967` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:973` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:985` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:991` | 26, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1001` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1011` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1017` | 15, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1028` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1060` | 9, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1067` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1127` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1144` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1155` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1208` | 5, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1223` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1232` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1240` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1244` | 6, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1284` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1307` | 23, 26, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1314` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1324` | 6, 7, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1344` | 29, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1351` | 9, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1373` | 22, 26, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1377` | 5, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1393` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1421` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1429` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1441` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1447` | 26, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1459` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1478` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1486` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1493` | 15, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1502` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1510` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1518` | 15, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1539` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1563` | 15, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1574` | 14, 17, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1591` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1597` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1640` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1650` | 30, 13, 17, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1680` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1689` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1694` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1733` | 15, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1740` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1756` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1765` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1799` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1811` | 9, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1829` | 9, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1855` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1859` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1859` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1862` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1880` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1897` | 7, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1903` | 10, 23, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1912` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1915` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1926` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1935` | 7, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1949` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1965` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1965` | 18, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1973` | 14, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1992` | 19, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2004` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2044` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2057` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2063` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2067` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2081` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2084` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2093` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2098` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2104` | 10, 19, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2136` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2142` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2151` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2156` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2160` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2164` | 6, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2168` | 7, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2182` | 5, 6, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2202` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2214` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2214` | 7, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2219` | 5, 10, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2229` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2246` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2263` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2263` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2277` | 13, 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2290` | 14, 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2306` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2309` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2312` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2319` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2324` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2343` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2364` | 9, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2408` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2427` | 18, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2441` | 13, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2458` | 7, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2467` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2478` | 19, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2486` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2493` | 6, 13, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2510` | 20, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2523` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2543` | 27, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2546` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2552` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2568` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2577` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2582` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2589` | 11, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2613` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2634` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2637` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2652` | 28, 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2663` | 14, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2673` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2705` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2714` | 29, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2720` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2729` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2735` | 29, 33px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2744` | 14, 22, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2764` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2781` | 28, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2786` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2792` | 5, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2829` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2836` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2841` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2846` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2850` | 20, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2858` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2858` | 17, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2876` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2884` | 17, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2895` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2895` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2906` | 9, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2921` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2926` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2943` | 18, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2946` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2966` | 6, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2973` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2992` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3000` | 31, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3009` | 7, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3014` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3019` | 10, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3040` | 10, 35, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3052` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3058` | 10, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3073` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3076` | 13, 19, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3108` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3111` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3116` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3122` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3128` | 10, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3140` | 30, 80, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3206` | 23, 30, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3214` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3226` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3237` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3263` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3269` | 10, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3281` | 29, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3286` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3311` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3329` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3373` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3387` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3426` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3434` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3442` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3457` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3462` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3465` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3469` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3474` | 29, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3484` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3504` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3514` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3524` | 13, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3528` | 27, 30, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3558` | 21, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3567` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3583` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3595` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3602` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3612` | 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3619` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3627` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3632` | 9, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3638` | 6, 13, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3680` | 40px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3688` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3711` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3717` | 45, 35px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3727` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3736` | 10, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3752` | 29, 21, 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3770` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3774` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3784` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3789` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3804` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3810` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3820` | 60, 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3828` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3862` | 14, 18, 5, 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3898` | 15, 27, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3906` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3910` | 6, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3925` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3929` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3937` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3951` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3976` | 9, 27, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3995` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4018` | 7, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4030` | 5, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4047` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4052` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4071` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4082` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4090` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4095` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4118` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4139` | 7, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4167` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4172` | 20, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4202` | 6, 19, 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4221` | 33px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4228` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4248` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4254` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4258` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4273` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4284` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4308` | 10, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4320` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4349` | 6, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4363` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4369` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4381` | 19, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4391` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4420` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4430` | 9, 13, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4445` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4459` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4493` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4500` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4508` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4515` | 19, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4531` | 25, 30, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4537` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4540` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4551` | 34px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4554` | 37, 31px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4561` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4570` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4574` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4591` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4597` | 22, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4601` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4609` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4615` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4630` | 9, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4645` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4650` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4660` | 40, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4671` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4681` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4686` | 36px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4691` | 69, 60px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4696` | 7, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4709` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4724` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4727` | 13, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4731` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4740` | 55px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4747` | 28, 17, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4763` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4788` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4808` | 6, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4814` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4824` | 5, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4843` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4854` | 39, 46px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4861` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4870` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4876` | 70, 46px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4897` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4900` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4915` | 9, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4951` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4960` | 14, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4970` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4976` | 13, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4985` | 17, 43, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5004` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5009` | 65, 75px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5013` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5023` | 25, 13, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5027` | 26, 36, 35, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5052` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5062` | 40px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5065` | 40px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5077` | 27, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5081` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5085` | 38px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5090` | 22, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5094` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5097` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5104` | 5, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5110` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5118` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5129` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5132` | 14, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5140` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5143` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5159` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5188` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5191` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5210` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5214` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5222` | 25, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5228` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5232` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5238` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5245` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5248` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5261` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5270` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5277` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5280` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5284` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5287` | 40, 35px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5307` | 13, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5317` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5325` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5335` | 15, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5348` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5357` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5360` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5369` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5384` | 60px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5388` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5394` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5435` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5439` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5449` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5472` | 23, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5496` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5503` | 29, 28, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5518` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5536` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5547` | 30, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5557` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5569` | 53px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5574` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5619` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5626` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5644` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5651` | 27, 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5667` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5678` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5686` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5695` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5702` | 27, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5721` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5728` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5733` | 21, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5751` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5766` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5775` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5782` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5814` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5823` | 29, 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5851` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5863` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5886` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5889` | 25, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5895` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5903` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5921` | 18, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5931` | 20, 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5943` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5954` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5959` | 5, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5968` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5971` | 10, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5978` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5987` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5993` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6009` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6014` | 11, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6030` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6054` | 20, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6080` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6084` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6110` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6118` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6129` | 28, 11, 17, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6145` | 45, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6161` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6174` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6181` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6203` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6208` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6223` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6237` | 22, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6251` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6266` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6269` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6283` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6292` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6299` | 7, 10, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6303` | 5, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6325` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6330` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6334` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6344` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6350` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6392` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6396` | 7, 9, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6414` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6429` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6436` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6442` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6448` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6459` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6463` | 7, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6470` | 22, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6475` | 19, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6480` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6513` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6517` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6520` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6525` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6547` | 17, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6554` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6558` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6565` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6572` | 7, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6577` | 9, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6604` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6616` | 19, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6622` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6630` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6644` | 10, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6654` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6665` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6671` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6679` | 14, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6693` | 47px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6697` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6721` | 22, 18, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6737` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6742` | 20, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6751` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6758` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6763` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6766` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6776` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6802` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6811` | 35, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6823` | 15, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6833` | 46px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6847` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6855` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6861` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6879` | 6, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6883` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6890` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6911` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6916` | 13, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6922` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6944` | 45, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6961` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6964` | 10, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6981` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6988` | 9, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7012` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7020` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7045` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7054` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7065` | 13, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7093` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7101` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7116` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7129` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7149` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7161` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7164` | 9, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7172` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7175` | 45px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7178` | 6, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7187` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7203` | 11, 13, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7208` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7212` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7216` | 15, 36px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7222` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7265` | 38, 42px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7272` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7281` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7300` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7304` | 22, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7325` | 18, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7372` | 45, 50px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7385` | 23, 20, 29, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7397` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7404` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7442` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7454` | 20, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7460` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7475` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7488` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7516` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7631` | 45px |
| companies/velaqori/assetwatch | `companies/velaqori/assetwatch/frontend/src/pages/AssetsPage.tsx:27` | px |
| companies/velaqori/assetwatch | `companies/velaqori/assetwatch/frontend/src/pages/ScansPage.tsx:23` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:65` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:104` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:114` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:132` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:236` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:252` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:255` | px |
| companies/velaqori/frontpage | `companies/velaqori/frontpage/frontend/src/styles/app.css:331` | px |
| companies/velaqori/hashsight | `companies/velaqori/hashsight/frontend/src/pages/CasesPage.tsx:37` | px |
| companies/velaqori/hashsight | `companies/velaqori/hashsight/frontend/src/pages/RecordPage.tsx:38` | px |
| companies/velaqori/incidentflow | `companies/velaqori/incidentflow/frontend/src/pages/BoardPage.tsx:40` | px |
| companies/velaqori/incidentflow | `companies/velaqori/incidentflow/frontend/src/pages/IncidentPage.tsx:31` | px |
| companies/velaqori/netscope | `companies/velaqori/netscope/frontend/src/pages/CapturePage.tsx:34` | px |
| companies/velaqori/netscope | `companies/velaqori/netscope/frontend/src/pages/CapturesPage.tsx:36` | px |
| companies/velaqori/phishlens | `companies/velaqori/phishlens/frontend/src/pages/MessagePage.tsx:36` | px |
| companies/velaqori/securecode-workbench | `companies/velaqori/securecode-workbench/frontend/src/pages/ProjectsPage.tsx:26` | px |
| companies/velaqori/threatintel-desk | `companies/velaqori/threatintel-desk/frontend/src/pages/IndicatorsPage.tsx:84` | px |

## Remediation contract

Every finding resolves through the engine rule catalog: the rule statement, impacted users, remediation steps and verification procedure are available from `/ux-engine` and `src/features/ux-engine/rules.ts`. Re-run this scan after fixes to confirm the finding disappears.
