# UX engine repository audit

Generated 2026-12-04 by `northstar scan` (`npm run ux:scan`) from Northstar's static detectors.

Scope: **32 frontends**, **690 source files**, **679 findings**.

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
| Company platform (Next.js) | 131 | 0 | 0 | 1 | 0 | 0 | 1 | 0 |
| WorkNiche (Next.js) | 80 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Vocal separator web app | 14 | 0 | 0 | 76 | 0 | 0 | 75 | 1 |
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
| companies/tamuzi/transcriptwise | 30 | 0 | 0 | 581 | 0 | 4 | 569 | 8 |
| companies/tamuzi/tutorspring | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/assetwatch | 15 | 0 | 0 | 2 | 0 | 0 | 2 | 0 |
| companies/velaqori/chessscope | 28 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/circuitlab-calc | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/dependsecure | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/fileguard | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| companies/velaqori/frontpage | 36 | 0 | 0 | 8 | 0 | 0 | 0 | 8 |
| companies/velaqori/hashsight | 15 | 0 | 0 | 2 | 0 | 0 | 2 | 0 |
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

Root: `companies/tamuzi/transcriptwise/frontend/src` — 581 findings.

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
| 20 | minor | high | TOKEN-ELEVATION-01 (P36/P44/P76) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:563` | z-index 90 escalates past the named stacking layers (0–50); isolate the stacking context instead. |
| 21 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:580` | Rule ".sidebar" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 22 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:591` | Rule ".sidebar-brand" uses literal spacing 28, 22, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 23 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:594` | Rule ".brand" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 24 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:638` | Rule ".workspace-label" uses literal spacing 9, 20, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 25 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:670` | Rule ".sidebar-new" uses literal spacing 18, 27, 10, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 26 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:696` | Rule ".nav-label" uses literal spacing 30, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 27 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:704` | Rule ".main-nav" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 28 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:707` | Rule ".main-nav a" uses literal spacing 11, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 29 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:739` | Rule ".nav-count" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 30 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:754` | Rule ".sidebar-note" uses literal spacing 20, 19, 23, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 31 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:767` | Rule ".sidebar-note .little-spark" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 32 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:776` | Rule ".sidebar-note p" uses literal spacing 7, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 33 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:782` | Rule ".sidebar-note a" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 34 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:796` | Rule ".sidebar-profile" uses literal spacing 18, 19, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 35 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:801` | Rule ".sidebar-profile > button" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 36 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:854` | Rule ".topbar" uses literal spacing 15, 37px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 37 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:868` | Rule ".topbar-end" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 38 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:874` | Rule ".breadcrumbs" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 39 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:894` | Rule ".topbar-end" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 40 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:897` | Rule ".topbar-tagline" uses literal spacing 6, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 41 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:927` | Rule ".mobile-sidebar" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 42 | minor | high | TOKEN-ELEVATION-01 (P36/P44/P76) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:930` | z-index 80 escalates past the named stacking layers (0–50); isolate the stacking context instead. |
| 43 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:946` | Rule ".mobile-sidebar .sidebar-brand" uses literal spacing 38px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 44 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:949` | Rule ".workspace-page" uses literal spacing 34, 42, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 45 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:955` | Rule ".page-heading" uses literal spacing 25, 5, 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 46 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:962` | Rule ".page-heading .eyebrow" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 47 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:970` | Rule ".page-heading p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 48 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:976` | Rule ".section-heading" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 49 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:988` | Rule ".section-heading .eyebrow" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 50 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:994` | Rule ".workspace-footer" uses literal spacing 26, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 51 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1004` | Rule ".workspace-footer > span:last-child" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 52 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1014` | Rule ".dashboard-page" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 53 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1020` | Rule ".dashboard-hero" uses literal spacing 15, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 54 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1031` | Rule ".hero-copy h1" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 55 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1063` | Rule ".hero-pills" uses literal spacing 9, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 56 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1070` | Rule ".hero-pills > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 57 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1130` | Rule ".source-tile" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 58 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1147` | Rule ".video-play" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 59 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1158` | Rule ".video-line" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 60 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1211` | Rule ".sheet-top" uses literal spacing 5, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 61 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1226` | Rule ".sheet-title" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 62 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1235` | Rule ".sheet-text-line" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 63 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1243` | Rule ".sheet-text-line.shorter" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 64 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1247` | Rule ".sheet-check" uses literal spacing 6, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 65 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1287` | Rule ".art-caption" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 66 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1310` | Rule ".composer-top" uses literal spacing 23, 26, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 67 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1317` | Rule ".composer-top h2" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 68 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1327` | Rule ".example-button" uses literal spacing 6, 7, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 69 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1347` | Rule ".input-tabs" uses literal spacing 29, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 70 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1354` | Rule ".input-tabs > button" uses literal spacing 9, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 71 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1376` | Rule ".composer-body" uses literal spacing 22, 26, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 72 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1380` | Rule ".url-entry" uses literal spacing 5, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 73 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1396` | Rule ".url-entry input" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 74 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1427` | Rule ".language-option > summary" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 75 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1435` | Rule ".language-option > label" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 76 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1447` | Rule ".retrieval-disclosure" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 77 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1453` | Rule ".composer-footer" uses literal spacing 26, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 78 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1465` | Rule ".composer-footer > a" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 79 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1484` | Rule ".transcript-title-input" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 80 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1492` | Rule ".paste-input textarea" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 81 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1499` | Rule ".paste-footer" uses literal spacing 15, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 82 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1508` | Rule ".paste-footer > div" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 83 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1516` | Rule ".sample-disclosure" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 84 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1524` | Rule ".dropzone" uses literal spacing 15, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 85 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1545` | Rule ".dropzone p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 86 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1569` | Rule ".upload-bottom" uses literal spacing 15, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 87 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1580` | Rule ".retrieval-progress" uses literal spacing 14, 17, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 88 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1597` | Rule ".how-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 89 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1603` | Rule ".how-item" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 90 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1646` | Rule ".how-item h3" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 91 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1656` | Rule ".library-invitation" uses literal spacing 30, 13, 17, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 92 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1686` | Rule ".library-invitation > a" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 93 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1695` | Rule ".recent-grid" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 94 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1700` | Rule ".recent-card" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 95 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1739` | Rule ".recent-card-type" uses literal spacing 15, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 96 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1746` | Rule ".recent-card h3" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 97 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1762` | Rule ".activity-line" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 98 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1771` | Rule ".activity-line > span" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 99 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1808` | Rule ".dropdown-menu" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 100 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1820` | Rule ".dropdown-menu > a" uses literal spacing 9, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 101 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1838` | Rule ".dropdown-label" uses literal spacing 9, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 102 | minor | high | TOKEN-ELEVATION-01 (P36/P44/P76) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1864` | z-index 70 escalates past the named stacking layers (0–50); isolate the stacking context instead. |
| 103 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1868` | Rule ".dialog" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 104 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1868` | Rule ".dialog" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 105 | minor | high | TOKEN-ELEVATION-01 (P36/P44/P76) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1871` | z-index 75 escalates past the named stacking layers (0–50); isolate the stacking context instead. |
| 106 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1889` | Rule ".dialog-heading" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 107 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1906` | Rule ".dialog-heading > .icon-button" uses literal spacing 7, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 108 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1915` | Rule ".dialog-footer" uses literal spacing 10, 23, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 109 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1924` | Rule ".form-stack" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 110 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1927` | Rule ".auth-emblem" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 111 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1938` | Rule ".auth-switch" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 112 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1947` | Rule ".auth-footnote" uses literal spacing 7, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 113 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1961` | Rule ".delete-preview" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 114 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1977` | Rule ".section-edit-fields" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 115 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1977` | Rule ".section-edit-fields" uses literal spacing 18, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 116 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1985` | Rule ".edit-item" uses literal spacing 14, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 117 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2004` | Rule ".workflow-steps" uses literal spacing 19, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 118 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2016` | Rule ".workflow-steps > li" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 119 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2056` | Rule ".new-page-heading" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 120 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2069` | Rule ".new-help-grid" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 121 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2075` | Rule ".new-help-grid > div > svg" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 122 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2079` | Rule ".new-help-grid strong" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 123 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2093` | Rule ".review-heading" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 124 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2096` | Rule ".review-heading > .text-button" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 125 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2105` | Rule ".review-heading p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 126 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2110` | Rule ".review-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 127 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2116` | Rule ".panel-heading" uses literal spacing 10, 19, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 128 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2148` | Rule ".source-metadata" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 129 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2154` | Rule ".source-facts" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 130 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2163` | Rule ".source-facts > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 131 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2168` | Rule ".source-metadata > .subtle-link" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 132 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2172` | Rule ".language-label" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 133 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2176` | Rule ".language-label input" uses literal spacing 6, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 134 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2180` | Rule ".editor-toolbar" uses literal spacing 7, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 135 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2194` | Rule ".small-tabs > button" uses literal spacing 5, 6, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 136 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2214` | Rule ".editor-actions" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 137 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2229` | Rule ".segment-editor" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 138 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2229` | Rule ".segment-editor" uses literal spacing 7, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 139 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2234` | Rule ".edit-segment" uses literal spacing 5, 10, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 140 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2244` | Rule ".segment-gutter" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 141 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2264` | Rule ".edit-segment textarea" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 142 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2281` | Rule ".original-preview" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 143 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2281` | Rule ".original-preview" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 144 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2295` | Rule ".editor-footer" uses literal spacing 13, 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 145 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2308` | Rule ".source-save-bar" uses literal spacing 14, 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 146 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2324` | Rule ".options-panel" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 147 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2327` | Rule ".options-heading" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 148 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2330` | Rule ".options-heading .little-spark" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 149 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2337` | Rule ".options-heading p" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 150 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2342` | Rule ".options-panel > fieldset" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 151 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2361` | Rule ".level-options > label" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 152 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2382` | Rule ".depth-option" uses literal spacing 9, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 153 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2426` | Rule ".depth-option strong" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 154 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2445` | Rule ".more-options" uses literal spacing 18, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 155 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2459` | Rule ".more-options > div" uses literal spacing 13, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 156 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2476` | Rule ".mode-notice" uses literal spacing 7, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 157 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2485` | Rule ".mode-notice > .provider-dot" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 158 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2496` | Rule ".generate-button" uses literal spacing 19, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 159 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2504` | Rule ".options-footnote" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 160 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2511` | Rule ".below-panel-note" uses literal spacing 6, 13, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 161 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2528` | Rule ".pagination" uses literal spacing 20, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 162 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2541` | Rule ".guide-page" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 163 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2561` | Rule ".guide-header" uses literal spacing 27, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 164 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2564` | Rule ".guide-eyebrow" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 165 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2570` | Rule ".guide-eyebrow > .badge" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 166 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2586` | Rule ".guide-source-line" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 167 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2595` | Rule ".guide-source-line > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 168 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2600` | Rule ".mini-tag" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 169 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2607` | Rule ".guide-mode-banner" uses literal spacing 11, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 170 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2631` | Rule ".guide-mode-banner > details > summary" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 171 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2652` | Rule ".guide-mode-banner > details > div > p + p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 172 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2655` | Rule ".regeneration-status" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 173 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2670` | Rule ".workspace-grid" uses literal spacing 28, 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 174 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2681` | Rule ".guide-navigation > .eyebrow" uses literal spacing 14, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 175 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2691` | Rule ".guide-navigation nav > button" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 176 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2723` | Rule ".guide-navigation nav > button.nav-section-divider" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 177 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2732` | Rule ".guide-nav-foot" uses literal spacing 29, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 178 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2738` | Rule ".guide-nav-foot > svg" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 179 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2747` | Rule ".guide-nav-foot p" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 180 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2753` | Rule ".guide-reading" uses literal spacing 29, 33px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 181 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2762` | Rule ".reading-heading" uses literal spacing 14, 22, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 182 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2782` | Rule ".section-controls" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 183 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2802` | Rule ".learning-item + .learning-item" uses literal spacing 28, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 184 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2807` | Rule ".learning-item h3" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 185 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2813` | Rule ".provenance-label" uses literal spacing 5, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 186 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2850` | Rule ".rich-text > ol + p" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 187 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2857` | Rule ".rich-text ul" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 188 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2862` | Rule ".rich-text ol" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 189 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2867` | Rule ".rich-text li" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 190 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2871` | Rule ".rich-text h3" uses literal spacing 20, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 191 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2879` | Rule ".rich-text pre" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 192 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2879` | Rule ".rich-text pre" uses literal spacing 17, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 193 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2897` | Rule ".rich-text :not(pre) > code" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 194 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2905` | Rule ".rich-text blockquote" uses literal spacing 17, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 195 | minor | low | A11Y-SCROLL-01 (P46/P10) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2916` | Rule ".table-scroll" creates an auto-scrollable region; verify the rendered element is keyboard reachable (native control, tabindex=0 or a roving-tabindex widget) and that focus can leave it. |
| 196 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2916` | Rule ".table-scroll" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 197 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2927` | Rule ".rich-text th" uses literal spacing 9, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 198 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2942` | Rule ".section-takeaways .learning-item" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 199 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2947` | Rule ".takeaway-number" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 200 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2964` | Rule ".item-details" uses literal spacing 18, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 201 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2967` | Rule ".item-details > div" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 202 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2987` | Rule ".source-refs" uses literal spacing 6, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 203 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2994` | Rule ".source-refs > button" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 204 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3013` | Rule ".section-quotes .rich-text" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 205 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3021` | Rule ".continue-learning" uses literal spacing 31, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 206 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3030` | Rule ".continue-learning h3" uses literal spacing 7, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 207 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3035` | Rule ".continue-learning > div:last-child" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 208 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3040` | Rule ".continue-learning button" uses literal spacing 10, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 209 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3061` | Rule ".reading-footer" uses literal spacing 10, 35, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 210 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3073` | Rule ".reading-footer > span:first-child" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 211 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3079` | Rule ".source-reader-toolbar" uses literal spacing 10, 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 212 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3094` | Rule ".source-passages" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 213 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3097` | Rule ".source-passage" uses literal spacing 13, 19, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 214 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3129` | Rule ".transcript-reader > .button" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 215 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3132` | Rule ".transcript-reader .original-preview" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 216 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3137` | Rule ".personal-notes > p" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 217 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3143` | Rule ".personal-notes textarea" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 218 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3149` | Rule ".notes-save-bar" uses literal spacing 10, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 219 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3161` | Rule ".processing-view" uses literal spacing 30, 80, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 220 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3227` | Rule ".processing-status" uses literal spacing 23, 30, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 221 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3235` | Rule ".processing-status > p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 222 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3247` | Rule ".task-progress-track" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 223 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3258` | Rule ".processing-view > .button-row" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 224 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3284` | Rule ".learning-section-intro p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 225 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3290` | Rule ".quiz-meter" uses literal spacing 10, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 226 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3302` | Rule ".quiz-question" uses literal spacing 29, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 227 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3307` | Rule ".quiz-question > legend" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 228 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3332` | Rule ".quiz-question legend small" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 229 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3350` | Rule ".quiz-options > label" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 230 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3395` | Rule ".quiz-submit" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 231 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3409` | Rule ".quiz-result-banner" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 232 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3448` | Rule ".question-review" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 233 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3456` | Rule ".question-review h3" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 234 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3464` | Rule ".submitted-answer" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 235 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3479` | Rule ".submitted-answer p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 236 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3484` | Rule ".expected-answer" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 237 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3487` | Rule ".expected-answer > .rich-text" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 238 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3491` | Rule ".expected-answer > p" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 239 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3496` | Rule ".quiz-history" uses literal spacing 29, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 240 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3506` | Rule ".quiz-history > button" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 241 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3526` | Rule ".flashcard-toolbar" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 242 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3536` | Rule ".flashcard-toolbar > span" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 243 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3546` | Rule ".study-progress" uses literal spacing 13, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 244 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3550` | Rule ".study-card" uses literal spacing 27, 30, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 245 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3580` | Rule ".study-card-content" uses literal spacing 21, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 246 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3589` | Rule ".study-card-content > p" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 247 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3605` | Rule ".keyboard-key" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 248 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3617` | Rule ".study-card-bottom" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 249 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3624` | Rule ".study-card-bottom > a" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 250 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3634` | Rule ".study-hint" uses literal spacing 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 251 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3641` | Rule ".card-rating" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 252 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3649` | Rule ".card-rating > p > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 253 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3654` | Rule ".card-rating > div:not(.spinner-wrap)" uses literal spacing 9, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 254 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3660` | Rule ".card-rating > div > button" uses literal spacing 6, 13, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 255 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3702` | Rule ".study-complete" uses literal spacing 40px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 256 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3710` | Rule ".complete-illustration" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 257 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3733` | Rule ".study-complete .button-row" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 258 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3739` | Rule ".flashcard-page-grid" uses literal spacing 45, 35px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 259 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3749` | Rule ".study-sidebar > .section-icon" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 260 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3758` | Rule ".study-sidebar > p" uses literal spacing 10, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 261 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3774` | Rule ".study-numbers" uses literal spacing 29, 21, 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 262 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3792` | Rule ".study-tip" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 263 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3796` | Rule ".study-tip > svg" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 264 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3806` | Rule ".study-tip p" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 265 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3811` | Rule ".schedule-details" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 266 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3826` | Rule ".schedule-details p" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 267 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3832` | Rule ".study-page-footnote" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 268 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3842` | Rule ".empty-state" uses literal spacing 60, 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 269 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3850` | Rule ".empty-icon" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 270 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3884` | Rule ".guest-banner" uses literal spacing 14, 18, 5, 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 271 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3920` | Rule ".library-tabs" uses literal spacing 15, 27, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 272 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3928` | Rule ".library-tabs > div" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 273 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3932` | Rule ".library-tabs > div > button" uses literal spacing 6, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 274 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3947` | Rule ".library-tabs > .muted" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 275 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3951` | Rule ".library-toolbar" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 276 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3959` | Rule ".search-box" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 277 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3973` | Rule ".search-box > input" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 278 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4004` | Rule ".library-filters select" uses literal spacing 9, 27, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 279 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4026` | Rule ".select-with-icon select" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 280 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4049` | Rule ".library-tags" uses literal spacing 7, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 281 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4061` | Rule ".tag-filter" uses literal spacing 5, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 282 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4078` | Rule ".library-results.grid" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 283 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4083` | Rule ".library-card" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 284 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4102` | Rule ".library-card-top" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 285 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4113` | Rule ".library-card-badges .badge" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 286 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4124` | Rule ".library-card-main" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 287 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4129` | Rule ".library-source" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 288 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4152` | Rule ".card-organizing" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 289 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4173` | Rule ".library-card-footer" uses literal spacing 7, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 290 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4201` | Rule ".library-results.list" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 291 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4206` | Rule ".library-results.list .library-card" uses literal spacing 20, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 292 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4236` | Rule ".library-retention" uses literal spacing 6, 19, 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 293 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4255` | Rule ".settings-grid" uses literal spacing 33px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 294 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4262` | Rule ".settings-nav" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 295 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4282` | Rule ".settings-content" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 296 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4288` | Rule ".settings-section" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 297 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4292` | Rule ".settings-section-heading" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 298 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4307` | Rule ".settings-section-heading p" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 299 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4318` | Rule ".theme-option" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 300 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4342` | Rule ".theme-miniature > div" uses literal spacing 10, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 301 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4354` | Rule ".theme-miniature > div > span:first-child" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 302 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4383` | Rule ".theme-option > div:nth-child(2)" uses literal spacing 6, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 303 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4397` | Rule ".theme-option p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 304 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4403` | Rule ".settings-form-grid" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 305 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4415` | Rule ".settings-save" uses literal spacing 19, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 306 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4425` | Rule ".integration-row" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 307 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4454` | Rule ".integration-row p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 308 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4464` | Rule ".configuration-note" uses literal spacing 9, 13, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 309 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4479` | Rule ".account-settings-callout" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 310 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4493` | Rule ".account-settings-callout p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 311 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4527` | Rule ".privacy-details" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 312 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4534` | Rule ".privacy-details ul" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 313 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4542` | Rule ".privacy-details li" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 314 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4549` | Rule ".data-actions" uses literal spacing 19, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 315 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4565` | Rule ".help-journey" uses literal spacing 25, 30, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 316 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4571` | Rule ".help-journey .how-icon" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 317 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4574` | Rule ".help-journey h2" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 318 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4585` | Rule ".help-page > .notice" uses literal spacing 34px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 319 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4588` | Rule ".help-content" uses literal spacing 37, 31px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 320 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4595` | Rule ".help-content .section-heading" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 321 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4604` | Rule ".faq-list > details" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 322 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4608` | Rule ".faq-list > details > summary" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 323 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4625` | Rule ".faq-list > details > p" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 324 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4631` | Rule ".help-side-panel" uses literal spacing 22, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 325 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4635` | Rule ".help-side-panel > svg" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 326 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4643` | Rule ".help-side-panel p" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 327 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4649` | Rule ".help-side-panel dl" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 328 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4664` | Rule ".help-api-link" uses literal spacing 9, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 329 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4679` | Rule ".help-api-link p" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 330 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4684` | Rule ".help-api-link a" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 331 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4694` | Rule ".landing-header" uses literal spacing 40, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 332 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4705` | Rule ".landing-header > nav" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 333 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4715` | Rule ".landing-header > div" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 334 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4720` | Rule ".landing main" uses literal spacing 36px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 335 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4725` | Rule ".landing-hero" uses literal spacing 69, 60px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 336 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4730` | Rule ".landing-eyebrow" uses literal spacing 7, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 337 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4743` | Rule ".landing-hero h1" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 338 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4758` | Rule ".landing-hero > .button-row" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 339 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4761` | Rule ".landing-hero .button" uses literal spacing 13, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 340 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4765` | Rule ".landing-no-account" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 341 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4774` | Rule ".landing-flow" uses literal spacing 55px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 342 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4781` | Rule ".landing-flow > div" uses literal spacing 28, 17, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 343 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4797` | Rule ".flow-icon" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 344 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4822` | Rule ".landing-flow strong" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 345 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4842` | Rule ".flow-inputs" uses literal spacing 6, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 346 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4848` | Rule ".flow-inputs > span" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 347 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4858` | Rule ".flow-concept" uses literal spacing 5, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 348 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4877` | Rule ".landing-section h2" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 349 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4888` | Rule ".landing-features" uses literal spacing 39, 46px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 350 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4895` | Rule ".landing-features article > svg" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 351 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4904` | Rule ".landing-features p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 352 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4910` | Rule ".landing-example" uses literal spacing 70, 46px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 353 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4931` | Rule ".landing-example > div > .text-button" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 354 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4934` | Rule ".example-caption" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 355 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4949` | Rule ".example-guide-top" uses literal spacing 9, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 356 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4985` | Rule ".example-guide h3" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 357 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4994` | Rule ".example-next-step" uses literal spacing 14, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 358 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5004` | Rule ".example-next-step p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 359 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5010` | Rule ".example-guide-bottom" uses literal spacing 13, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 360 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5019` | Rule ".landing-truth" uses literal spacing 17, 43, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 361 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5038` | Rule ".landing-truth p" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 362 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5043` | Rule ".landing-cta" uses literal spacing 65, 75px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 363 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5047` | Rule ".landing-cta h2" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 364 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5057` | Rule ".landing-cta .button" uses literal spacing 25, 13, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 365 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5061` | Rule ".landing-footer" uses literal spacing 26, 36, 35, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 366 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5086` | Rule ".landing-footer > a:last-child" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 367 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5096` | Rule ".workspace-page" uses literal spacing 40px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 368 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5099` | Rule ".dashboard-page" uses literal spacing 40px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 369 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5111` | Rule ".composer-top" uses literal spacing 27, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 370 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5115` | Rule ".composer-body" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 371 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5119` | Rule ".how-section" uses literal spacing 38px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 372 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5124` | Rule ".sidebar-brand" uses literal spacing 22, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 373 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5128` | Rule ".workspace-label" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 374 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5131` | Rule ".sidebar-new" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 375 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5138` | Rule ".sidebar-note p" uses literal spacing 5, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 376 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5144` | Rule ".sidebar-profile" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 377 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5152` | Rule ".sidebar-brand" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 378 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5163` | Rule ".workspace-label" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 379 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5166` | Rule ".sidebar-new" uses literal spacing 14, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 380 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5174` | Rule ".topbar" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 381 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5177` | Rule ".workspace-page" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 382 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5193` | Rule ".learning-illustration" uses literal spacing 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 383 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5222` | Rule ".how-grid" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 384 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5225` | Rule ".how-item" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 385 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5244` | Rule ".workspace-grid" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 386 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5248` | Rule ".guide-navigation nav > button" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 387 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5256` | Rule ".guide-reading" uses literal spacing 25, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 388 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5262` | Rule ".review-grid" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 389 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5266` | Rule ".options-panel" uses literal spacing 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 390 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5272` | Rule ".panel-heading" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 391 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5279` | Rule ".source-facts" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 392 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5282` | Rule ".library-results.grid" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 393 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5295` | Rule ".guest-banner" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 394 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5304` | Rule ".settings-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 395 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5311` | Rule ".settings-section" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 396 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5314` | Rule ".flashcard-page-grid" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 397 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5318` | Rule ".landing-header" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 398 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5321` | Rule ".landing-example" uses literal spacing 40, 35px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 399 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5341` | Rule ".workspace-label" uses literal spacing 13, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 400 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5351` | Rule ".sidebar-new" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 401 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5359` | Rule ".main-nav" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 402 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5369` | Rule ".sidebar-note" uses literal spacing 15, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 403 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5382` | Rule ".sidebar-profile" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 404 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5391` | Rule ".workspace-page" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 405 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5394` | Rule ".topbar" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 406 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5403` | Rule ".dashboard-hero" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 407 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5418` | Rule ".learning-illustration" uses literal spacing 60px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 408 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5422` | Rule ".hero-pills" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 409 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5428` | Rule ".how-item" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 410 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5469` | Rule ".workspace-grid" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 411 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5473` | Rule ".guide-navigation nav > button" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 412 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5483` | Rule ".guide-reading" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 413 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5506` | Rule ".study-card" uses literal spacing 23, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 414 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5530` | Rule ".topbar" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 415 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5537` | Rule ".workspace-page" uses literal spacing 29, 28, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 416 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5552` | Rule ".dashboard-page" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 417 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5570` | Rule ".landing-header > nav" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 418 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5581` | Rule ".landing-example" uses literal spacing 30, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 419 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5591` | Rule ".landing-features" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 420 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5603` | Rule ".landing-hero" uses literal spacing 53px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 421 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5608` | Rule ".review-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 422 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5653` | Rule ".workspace-grid" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 423 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5660` | Rule ".mobile-guide-nav" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 424 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5678` | Rule ".mobile-guide-nav > select" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 425 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5685` | Rule ".guide-reading" uses literal spacing 27, 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 426 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5701` | Rule ".guest-banner" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 427 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5712` | Rule ".library-results.list .library-card" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 428 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5720` | Rule ".library-results.list .library-card-top" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 429 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5729` | Rule ".settings-grid" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 430 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5736` | Rule ".flashcard-page-grid" uses literal spacing 27, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 431 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5755` | Rule ".study-sidebar > p" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 432 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5762` | Rule ".study-sidebar > .checkbox-label" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 433 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5767` | Rule ".study-numbers" uses literal spacing 21, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 434 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5785` | Rule ".help-content" uses literal spacing 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 435 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5800` | Rule ".help-journey" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 436 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5809` | Rule ".landing-header" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 437 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5816` | Rule ".landing main" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 438 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5848` | Rule ".landing-features" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 439 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5857` | Rule ".landing-example" uses literal spacing 29, 30px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 440 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5885` | Rule ".landing-footer" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 441 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5897` | Rule ".breadcrumbs" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 442 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5923` | Rule ".mobile-menu-button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 443 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5926` | Rule ".workspace-page" uses literal spacing 25, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 444 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5932` | Rule ".dashboard-hero" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 445 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5940` | Rule ".hero-copy h1" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 446 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5958` | Rule ".hero-pills" uses literal spacing 18, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 447 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5968` | Rule ".composer-top" uses literal spacing 20, 18, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 448 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5980` | Rule ".example-button" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 449 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5991` | Rule ".input-tabs" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 450 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5996` | Rule ".input-tabs > button" uses literal spacing 5, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 451 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6005` | Rule ".composer-body" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 452 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6008` | Rule ".url-entry" uses literal spacing 10, 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 453 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6015` | Rule ".url-entry > input" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 454 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6027` | Rule ".url-entry .button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 455 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6033` | Rule ".input-context" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 456 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6049` | Rule ".retrieval-disclosure" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 457 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6054` | Rule ".composer-footer" uses literal spacing 11, 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 458 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6070` | Rule ".paste-footer" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 459 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6094` | Rule ".dropzone" uses literal spacing 20, 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 460 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6120` | Rule "  .recent-section" uses literal spacing 29px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 461 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6124` | Rule ".section-heading" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 462 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6150` | Rule ".how-item" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 463 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6158` | Rule ".how-item h3" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 464 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6169` | Rule ".library-invitation" uses literal spacing 28, 11, 17, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 465 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6185` | Rule ".library-invitation > a" uses literal spacing 45, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 466 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6201` | Rule ".recent-card" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 467 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6214` | Rule ".activity-line" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 468 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6221` | Rule ".page-heading" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 469 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6243` | Rule ".workflow-steps" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 470 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6248` | Rule ".workflow-steps > li" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 471 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6263` | Rule ".new-page-heading" uses literal spacing 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 472 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6277` | Rule ".new-help-grid" uses literal spacing 22, 28px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 473 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6291` | Rule ".new-help-grid strong" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 474 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6306` | Rule ".review-grid" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 475 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6309` | Rule ".panel-heading" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 476 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6323` | Rule ".source-metadata" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 477 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6332` | Rule ".source-facts" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 478 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6339` | Rule ".editor-toolbar" uses literal spacing 7, 10, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 479 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6343` | Rule ".small-tabs > button" uses literal spacing 5, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 480 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6365` | Rule ".edit-segment textarea" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 481 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6370` | Rule ".editor-footer" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 482 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6374` | Rule ".source-save-bar" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 483 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6384` | Rule ".options-panel" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 484 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6390` | Rule ".dialog" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 485 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6432` | Rule ".guide-top-actions" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 486 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6436` | Rule "  .export-dropdown > .button" uses literal spacing 7, 9, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 487 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6457` | Rule ".guide-eyebrow" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 488 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6472` | Rule ".guide-source-line" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 489 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6479` | Rule ".guide-mode-banner" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 490 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6485` | Rule ".guide-mode-banner > .provider-dot" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 491 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6491` | Rule ".guide-mode-banner > details" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 492 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6502` | Rule ".workspace-grid" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 493 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6506` | Rule ".mobile-guide-nav" uses literal spacing 7, 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 494 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6513` | Rule ".guide-reading" uses literal spacing 22, 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 495 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6518` | Rule ".reading-heading" uses literal spacing 19, 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 496 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6523` | Rule ".reading-heading h2" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 497 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6559` | Rule ".learning-item + .learning-item" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 498 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6563` | Rule ".source-refs" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 499 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6566` | Rule "  .source-refs > button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 500 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6571` | Rule ".section-takeaways .learning-item" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 501 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6593` | Rule ".continue-learning" uses literal spacing 17, 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 502 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6600` | Rule ".continue-learning button" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 503 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6604` | Rule ".reading-footer" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 504 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6611` | Rule ".source-reader-toolbar" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 505 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6618` | Rule ".source-reader-toolbar > .button" uses literal spacing 7, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 506 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6623` | Rule ".source-passage" uses literal spacing 9, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 507 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6650` | Rule ".processing-view" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 508 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6662` | Rule ".processing-status" uses literal spacing 19, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 509 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6668` | Rule ".regeneration-status" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 510 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6676` | Rule ".learning-section-intro" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 511 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6690` | Rule ".quiz-meter" uses literal spacing 10, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 512 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6700` | Rule ".quiz-question > legend" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 513 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6711` | Rule ".quiz-options > label" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 514 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6717` | Rule ".quiz-submit" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 515 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6725` | Rule ".quiz-result-banner" uses literal spacing 14, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 516 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6739` | Rule ".quiz-result-banner > .button" uses literal spacing 47px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 517 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6743` | Rule ".question-review" uses literal spacing 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 518 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6767` | Rule ".study-card" uses literal spacing 22, 18, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 519 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6783` | Rule ".study-card-icon" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 520 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6788` | Rule ".study-card-content" uses literal spacing 20, 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 521 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6797` | Rule ".study-card-bottom" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 522 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6804` | Rule ".card-rating > p > span" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 523 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6809` | Rule ".card-rating > div:not(.spinner-wrap)" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 524 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6812` | Rule ".card-rating > div > button" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 525 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6822` | Rule ".study-navigation" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 526 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6848` | Rule ".flashcard-page-grid" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 527 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6857` | Rule ".study-numbers" uses literal spacing 35, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 528 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6869` | Rule ".guest-banner" uses literal spacing 15, 10px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 529 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6879` | Rule ".guest-banner > .text-button" uses literal spacing 46px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 530 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6893` | Rule ".library-toolbar" uses literal spacing 11px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 531 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6901` | Rule ".library-filters" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 532 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6907` | Rule ".library-filters select" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 533 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6928` | Rule ".library-tags" uses literal spacing 6, 19px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 534 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6932` | Rule ".tag-filter" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 535 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6939` | Rule ".library-card" uses literal spacing 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 536 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6960` | Rule ".library-retention" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 537 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6965` | Rule ".library-results.list .library-card" uses literal spacing 13, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 538 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6971` | Rule ".library-results.list .library-card-top" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 539 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6993` | Rule ".empty-state" uses literal spacing 45, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 540 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7010` | Rule ".settings-section" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 541 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7013` | Rule ".settings-section-heading" uses literal spacing 10, 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 542 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7030` | Rule ".theme-option" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 543 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7037` | Rule ".theme-miniature > div" uses literal spacing 9, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 544 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7061` | Rule ".settings-save" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 545 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7069` | Rule ".integration-row" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 546 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7094` | Rule ".configuration-note" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 547 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7103` | Rule ".account-settings-callout" uses literal spacing 14px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 548 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7114` | Rule ".signed-in-row" uses literal spacing 13, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 549 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7142` | Rule ".data-actions" uses literal spacing 18px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 550 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7150` | Rule ".help-journey" uses literal spacing 25px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 551 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7165` | Rule ".help-journey h2" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 552 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7178` | Rule ".help-side-panel" uses literal spacing 21px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 553 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7198` | Rule ".landing-header" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 554 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7210` | Rule ".landing-header > div" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 555 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7213` | Rule ".landing-header > div > .button" uses literal spacing 9, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 556 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7221` | Rule ".landing main" uses literal spacing 20px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 557 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7224` | Rule ".landing-hero" uses literal spacing 45px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 558 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7227` | Rule ".landing-eyebrow" uses literal spacing 6, 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 559 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7236` | Rule ".landing-hero h1" uses literal spacing 22px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 560 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7252` | Rule ".landing-hero .button" uses literal spacing 11, 13, 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 561 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7257` | Rule ".landing-hero > .button-row" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 562 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7261` | Rule ".landing-no-account" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 563 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7265` | Rule ".landing-flow" uses literal spacing 15, 36px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 564 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7271` | Rule ".landing-flow > div" uses literal spacing 23px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 565 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7314` | Rule ".landing-section" uses literal spacing 38, 42px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 566 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7321` | Rule ".landing-section h2" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 567 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7330` | Rule ".landing-features" uses literal spacing 27px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 568 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7349` | Rule ".landing-features p" uses literal spacing 9px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 569 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7353` | Rule ".landing-example" uses literal spacing 22, 26px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 570 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7374` | Rule ".example-guide" uses literal spacing 18, 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 571 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7421` | Rule ".landing-cta" uses literal spacing 45, 50px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 572 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7434` | Rule ".landing-footer" uses literal spacing 23, 20, 29, 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 573 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7446` | Rule ".library-results.grid" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 574 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7453` | Rule ".guide-top-actions" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 575 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7494` | Rule ".example-button" uses literal spacing 15px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 576 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7506` | Rule ".guide-reading" uses literal spacing 20, 17px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 577 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7515` | Rule ".section-controls" uses literal spacing 13px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 578 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7530` | Rule ".theme-option" uses literal spacing 6px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 579 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7543` | Rule ".topbar-start .breadcrumbs" uses literal spacing 5px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 580 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7574` | Rule ".empty-state" uses literal spacing 7px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |
| 581 | minor | medium | TOKEN-SPACING-01 (P13/P69/P32) | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7689` | Rule ".library-invitation > a" uses literal spacing 45px, off the 4px-base scale (4, 8, 12, 16, 24, 32, 48, 64). |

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

Root: `companies/velaqori/hashsight/frontend/src` — 2 findings.

| # | Severity | Conf. | Rule | Location | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/hashsight/frontend/src/pages/CasesPage.tsx:37` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |
| 2 | minor | medium | A11Y-HEADING-01 (P62/P41) | `companies/velaqori/hashsight/frontend/src/pages/RecordPage.tsx:38` | Heading level jumps from h1 to h3; insert the missing level or restructure the outline (per-file analysis — verify the composed page). |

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
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:563` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:580` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:591` | 28, 22, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:594` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:638` | 9, 20, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:670` | 18, 27, 10, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:696` | 30, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:704` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:707` | 11, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:739` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:754` | 20, 19, 23, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:767` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:776` | 7, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:782` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:796` | 18, 19, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:801` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:854` | 15, 37px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:868` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:874` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:894` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:897` | 6, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:927` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:930` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:946` | 38px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:949` | 34, 42, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:955` | 25, 5, 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:962` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:970` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:976` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:988` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:994` | 26, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1004` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1014` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1020` | 15, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1031` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1063` | 9, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1070` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1130` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1147` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1158` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1211` | 5, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1226` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1235` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1243` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1247` | 6, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1287` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1310` | 23, 26, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1317` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1327` | 6, 7, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1347` | 29, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1354` | 9, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1376` | 22, 26, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1380` | 5, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1396` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1427` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1435` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1447` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1453` | 26, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1465` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1484` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1492` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1499` | 15, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1508` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1516` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1524` | 15, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1545` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1569` | 15, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1580` | 14, 17, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1597` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1603` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1646` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1656` | 30, 13, 17, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1686` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1695` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1700` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1739` | 15, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1746` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1762` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1771` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1808` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1820` | 9, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1838` | 9, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1864` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1868` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1868` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1871` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1889` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1906` | 7, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1915` | 10, 23, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1924` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1927` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1938` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1947` | 7, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1961` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1977` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1977` | 18, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:1985` | 14, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2004` | 19, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2016` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2056` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2069` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2075` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2079` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2093` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2096` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2105` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2110` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2116` | 10, 19, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2148` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2154` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2163` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2168` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2172` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2176` | 6, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2180` | 7, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2194` | 5, 6, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2214` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2229` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2229` | 7, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2234` | 5, 10, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2244` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2264` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2281` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2281` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2295` | 13, 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2308` | 14, 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2324` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2327` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2330` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2337` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2342` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2361` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2382` | 9, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2426` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2445` | 18, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2459` | 13, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2476` | 7, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2485` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2496` | 19, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2504` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2511` | 6, 13, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2528` | 20, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2541` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2561` | 27, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2564` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2570` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2586` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2595` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2600` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2607` | 11, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2631` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2652` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2655` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2670` | 28, 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2681` | 14, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2691` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2723` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2732` | 29, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2738` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2747` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2753` | 29, 33px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2762` | 14, 22, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2782` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2802` | 28, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2807` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2813` | 5, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2850` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2857` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2862` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2867` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2871` | 20, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2879` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2879` | 17, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2897` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2905` | 17, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2916` | px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2916` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2927` | 9, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2942` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2947` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2964` | 18, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2967` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2987` | 6, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:2994` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3013` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3021` | 31, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3030` | 7, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3035` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3040` | 10, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3061` | 10, 35, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3073` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3079` | 10, 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3094` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3097` | 13, 19, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3129` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3132` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3137` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3143` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3149` | 10, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3161` | 30, 80, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3227` | 23, 30, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3235` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3247` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3258` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3284` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3290` | 10, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3302` | 29, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3307` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3332` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3350` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3395` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3409` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3448` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3456` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3464` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3479` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3484` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3487` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3491` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3496` | 29, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3506` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3526` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3536` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3546` | 13, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3550` | 27, 30, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3580` | 21, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3589` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3605` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3617` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3624` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3634` | 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3641` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3649` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3654` | 9, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3660` | 6, 13, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3702` | 40px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3710` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3733` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3739` | 45, 35px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3749` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3758` | 10, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3774` | 29, 21, 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3792` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3796` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3806` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3811` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3826` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3832` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3842` | 60, 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3850` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3884` | 14, 18, 5, 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3920` | 15, 27, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3928` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3932` | 6, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3947` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3951` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3959` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:3973` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4004` | 9, 27, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4026` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4049` | 7, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4061` | 5, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4078` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4083` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4102` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4113` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4124` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4129` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4152` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4173` | 7, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4201` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4206` | 20, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4236` | 6, 19, 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4255` | 33px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4262` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4282` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4288` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4292` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4307` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4318` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4342` | 10, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4354` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4383` | 6, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4397` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4403` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4415` | 19, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4425` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4454` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4464` | 9, 13, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4479` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4493` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4527` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4534` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4542` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4549` | 19, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4565` | 25, 30, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4571` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4574` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4585` | 34px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4588` | 37, 31px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4595` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4604` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4608` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4625` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4631` | 22, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4635` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4643` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4649` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4664` | 9, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4679` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4684` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4694` | 40, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4705` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4715` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4720` | 36px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4725` | 69, 60px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4730` | 7, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4743` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4758` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4761` | 13, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4765` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4774` | 55px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4781` | 28, 17, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4797` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4822` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4842` | 6, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4848` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4858` | 5, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4877` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4888` | 39, 46px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4895` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4904` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4910` | 70, 46px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4931` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4934` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4949` | 9, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4985` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:4994` | 14, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5004` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5010` | 13, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5019` | 17, 43, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5038` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5043` | 65, 75px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5047` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5057` | 25, 13, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5061` | 26, 36, 35, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5086` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5096` | 40px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5099` | 40px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5111` | 27, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5115` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5119` | 38px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5124` | 22, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5128` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5131` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5138` | 5, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5144` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5152` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5163` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5166` | 14, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5174` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5177` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5193` | 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5222` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5225` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5244` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5248` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5256` | 25, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5262` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5266` | 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5272` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5279` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5282` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5295` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5304` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5311` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5314` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5318` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5321` | 40, 35px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5341` | 13, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5351` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5359` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5369` | 15, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5382` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5391` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5394` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5403` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5418` | 60px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5422` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5428` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5469` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5473` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5483` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5506` | 23, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5530` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5537` | 29, 28, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5552` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5570` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5581` | 30, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5591` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5603` | 53px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5608` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5653` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5660` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5678` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5685` | 27, 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5701` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5712` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5720` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5729` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5736` | 27, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5755` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5762` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5767` | 21, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5785` | 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5800` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5809` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5816` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5848` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5857` | 29, 30px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5885` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5897` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5923` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5926` | 25, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5932` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5940` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5958` | 18, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5968` | 20, 18, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5980` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5991` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:5996` | 5, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6005` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6008` | 10, 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6015` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6027` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6033` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6049` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6054` | 11, 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6070` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6094` | 20, 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6120` | 29px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6124` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6150` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6158` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6169` | 28, 11, 17, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6185` | 45, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6201` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6214` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6221` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6243` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6248` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6263` | 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6277` | 22, 28px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6291` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6306` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6309` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6323` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6332` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6339` | 7, 10, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6343` | 5, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6365` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6370` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6374` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6384` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6390` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6432` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6436` | 7, 9, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6457` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6472` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6479` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6485` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6491` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6502` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6506` | 7, 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6513` | 22, 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6518` | 19, 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6523` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6559` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6563` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6566` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6571` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6593` | 17, 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6600` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6604` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6611` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6618` | 7, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6623` | 9, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6650` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6662` | 19, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6668` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6676` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6690` | 10, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6700` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6711` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6717` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6725` | 14, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6739` | 47px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6743` | 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6767` | 22, 18, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6783` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6788` | 20, 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6797` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6804` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6809` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6812` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6822` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6848` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6857` | 35, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6869` | 15, 10px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6879` | 46px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6893` | 11px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6901` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6907` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6928` | 6, 19px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6932` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6939` | 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6960` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6965` | 13, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6971` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:6993` | 45, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7010` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7013` | 10, 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7030` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7037` | 9, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7061` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7069` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7094` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7103` | 14px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7114` | 13, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7142` | 18px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7150` | 25px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7165` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7178` | 21px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7198` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7210` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7213` | 9, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7221` | 20px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7224` | 45px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7227` | 6, 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7236` | 22px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7252` | 11, 13, 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7257` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7261` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7265` | 15, 36px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7271` | 23px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7314` | 38, 42px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7321` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7330` | 27px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7349` | 9px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7353` | 22, 26px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7374` | 18, 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7421` | 45, 50px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7434` | 23, 20, 29, 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7446` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7453` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7494` | 15px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7506` | 20, 17px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7515` | 13px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7530` | 6px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7543` | 5px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7574` | 7px |
| companies/tamuzi/transcriptwise | `companies/tamuzi/transcriptwise/frontend/src/styles.css:7689` | 45px |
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
