import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { scanRoot, type ScanTarget } from './walk';

const repoRoot = process.cwd();

/** Same target discovery as scripts/ux-scan.ts so the gate covers every UI. */
function discoverTargets(): ScanTarget[] {
  const targets: ScanTarget[] = [
    { label: 'Portfolio website', root: join(repoRoot, 'src') },
    { label: 'Challenge collection', root: join(repoRoot, 'challenges/src') },
    {
      label: 'Company platform (Next.js)',
      root: join(repoRoot, 'company-platform/src'),
    },
    { label: 'WorkNiche (Next.js)', root: join(repoRoot, 'workniche/src') },
    {
      label: 'Vocal separator web app',
      root: join(repoRoot, 'vocal-separator/web/src'),
    },
  ];

  // Discover all deployed company UI packages instead of maintaining a
  // partial list that silently drops products added after the inventory.
  const companiesRoot = join(repoRoot, 'companies');
  if (existsSync(companiesRoot)) {
    for (const company of readdirSync(companiesRoot, { withFileTypes: true })) {
      if (!company.isDirectory()) continue;
      const companyPath = join(companiesRoot, company.name);
      for (const app of readdirSync(companyPath, { withFileTypes: true })) {
        if (!app.isDirectory()) continue;
        for (const candidate of ['frontend/src', 'web/src']) {
          const root = join(companyPath, app.name, candidate);
          if (existsSync(root)) {
            targets.push({
              label: `companies/${company.name}/${app.name}`,
              root,
            });
          }
        }
      }
    }
  }
  return targets;
}

describe('UX engine repository gate', () => {
  it('the portfolio website passes every static detector', async () => {
    const report = await scanRoot(
      { label: 'Portfolio website', root: join(repoRoot, 'src') },
      repoRoot,
    );
    expect(report.findings).toEqual([]);
  });

  it('no frontend carries a defect-class (critical/major or high-confidence) finding', async () => {
    const reports = await Promise.all(
      discoverTargets().map((target) => scanRoot(target, repoRoot)),
    );
    const defects = reports.flatMap((report) =>
      report.findings.filter(
        (finding) =>
          finding.severity === 'critical' ||
          finding.severity === 'major' ||
          finding.confidence === 'high',
      ),
    );
    expect(defects).toEqual([]);
  }, 30_000);

  it('every remaining finding is an explicitly triaged review cue at the pinned baseline', async () => {
    const reports = await Promise.all(
      discoverTargets().map((target) => scanRoot(target, repoRoot)),
    );
    const remaining = reports.flatMap((report) => report.findings);
    for (const finding of remaining) {
      expect(finding.severity).toBe('minor');
      expect(finding.confidence).not.toBe('high');
      expect([
        'TOKEN-SPACING-01',
        'A11Y-SCROLL-01',
        'A11Y-HEADING-01',
      ]).toContain(finding.ruleId);
    }

    // Heading-level cues are pinned by location too. The detector reads one
    // file at a time, so it cannot see the <h2> that a shared component
    // renders. Reviewed: company-platform's `Section` (components/ui.tsx)
    // renders each title as an <h2>, so the composed OpenJarvis page is
    // h1 > h2 > h3 and the h3 cards are correctly nested. A new cue fails this
    // gate until the composed page has been checked and the location added.
    const headingCues = remaining
      .filter((finding) => finding.ruleId === 'A11Y-HEADING-01')
      .map((finding) => finding.location)
      .sort();
    expect(headingCues).toEqual([
      'company-platform/src/app/openjarvis/page.tsx:113',
    ]);

    // The scrollable-region inventory is pinned by location. CSS cannot confirm
    // rendered overflow or tab order, so these are low-confidence review cues.
    // TranscriptWise's keyboard journey explicitly runs axe's
    // scrollable-region-focusable rule across home, review, guide and study
    // sections; a new cue fails this gate until it has been browser-reviewed.
    const scrollCues = remaining
      .filter((finding) => finding.ruleId === 'A11Y-SCROLL-01')
      .map((finding) => finding.location)
      .sort();
    expect(scrollCues).toEqual(
      [
        'companies/tamuzi/transcriptwise/frontend/src/styles.css:580',
        'companies/tamuzi/transcriptwise/frontend/src/styles.css:927',
        'companies/tamuzi/transcriptwise/frontend/src/styles.css:1868',
        'companies/tamuzi/transcriptwise/frontend/src/styles.css:1977',
        'companies/tamuzi/transcriptwise/frontend/src/styles.css:2229',
        'companies/tamuzi/transcriptwise/frontend/src/styles.css:2281',
        'companies/tamuzi/transcriptwise/frontend/src/styles.css:2879',
        'companies/tamuzi/transcriptwise/frontend/src/styles.css:2916',
        'companies/velaqori/frontpage/frontend/src/styles/app.css:65',
        'companies/velaqori/frontpage/frontend/src/styles/app.css:104',
        'companies/velaqori/frontpage/frontend/src/styles/app.css:114',
        'companies/velaqori/frontpage/frontend/src/styles/app.css:132',
        'companies/velaqori/frontpage/frontend/src/styles/app.css:236',
        'companies/velaqori/frontpage/frontend/src/styles/app.css:252',
        'companies/velaqori/frontpage/frontend/src/styles/app.css:255',
        'companies/velaqori/frontpage/frontend/src/styles/app.css:331',
        'vocal-separator/web/src/styles.css:1618',
      ].sort(),
    );
  }, 30_000);
});
