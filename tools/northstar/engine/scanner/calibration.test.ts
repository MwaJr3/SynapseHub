import { describe, expect, it } from 'vitest';
import { DETECTORS } from './detectors';
import { resetScanIds } from './builder';
import type { DetectorContext, ScanFinding } from './types';

type Sample = {
  source: string;
  filePath: string;
  confidence?: ScanFinding['confidence'];
  severity?: ScanFinding['severity'];
};

type CalibrationFixture = {
  detector: string;
  detectors: string[];
  ruleId: string;
  positive: Sample[];
  negative: Sample[];
};

const tsx = (source: string, confidence?: Sample['confidence']): Sample => ({
  source, filePath: 'src/sample/Component.tsx', confidence,
});
const css = (source: string, confidence?: Sample['confidence']): Sample => ({
  source, filePath: 'src/sample/styles.css', confidence,
});

const fixtures: CalibrationFixture[] = [
  {
    detector: 'focus removal',
    detectors: ['detectFocusRemoval'],
    ruleId: 'A11Y-FOCUS-01',
    positive: [css('.field input { outline: none; }', 'high')],
    negative: [css('.field input { outline: none; } :focus-visible { outline: 2px solid #2547d6; }')],
  },
  {
    detector: 'touch target size',
    detectors: ['detectSmallTargets', 'detectCssTargets'],
    ruleId: 'A11Y-TARGET-01',
    positive: [
      tsx('<button className="h-8 w-8">Open</button>', 'medium'),
      css('.btn { min-height: 32px; padding: 6px 12px; }', 'medium'),
    ],
    negative: [
      tsx('<button className="size-11">Open</button>'),
      tsx('<button style={{ minHeight: 44, minWidth: 44 }}>Open</button>'),
    ],
  },
  {
    detector: 'form labels',
    detectors: ['detectUnlabelledInputs'],
    ruleId: 'FORM-LABEL-01',
    positive: [tsx('<input type="email" />', 'high')],
    negative: [tsx('<label htmlFor="email">Email</label><input id="email" type="email" />')],
  },
  {
    detector: 'accessible names',
    detectors: ['detectNamelessInteractive', 'detectMissingImageAlt'],
    ruleId: 'A11Y-NAME-01',
    positive: [
      tsx('<button><SearchIcon /></button>', 'medium'),
      tsx('<img src="/chart.png" />', 'high'),
    ],
    negative: [
      tsx('<button aria-label="Search"><SearchIcon /></button>'),
      tsx('<img src="/chart.png" alt="" />'),
    ],
  },
  {
    detector: 'elevation tokens',
    detectors: ['detectZIndexEscalation'],
    ruleId: 'TOKEN-ELEVATION-01',
    positive: [tsx('<div className="z-[9999]" />', 'high')],
    negative: [tsx('<div className="z-40" />')],
  },
  {
    detector: 'spacing scale',
    detectors: ['detectOffScaleSpacing'],
    ruleId: 'TOKEN-SPACING-01',
    positive: [tsx('<div className="p-[13px]" />', 'medium')],
    negative: [tsx('<div className="p-4" />')],
  },
  {
    detector: 'motion duration',
    detectors: ['detectMotionDuration'],
    ruleId: 'MOTION-DURATION-01',
    positive: [tsx('<div className="duration-[700ms]" />', 'high')],
    negative: [tsx('<div className="duration-200" />')],
  },
  {
    detector: 'reduced motion',
    detectors: ['detectReducedMotion'],
    ruleId: 'MOTION-REDUCED-01',
    positive: [css('.card { transition: transform 200ms ease-out; }', 'high')],
    negative: [css('.card { transition: transform 200ms ease-out; } @media (prefers-reduced-motion: reduce) { .card { transition: none; } }')],
  },
  {
    detector: 'contrast pair',
    detectors: ['detectContrastPairs'],
    ruleId: 'A11Y-CONTRAST-01',
    positive: [css('.faint { color: #9fb0d8; background: #f4f7ff; }', 'high')],
    negative: [css('.clear { color: #ffffff; background: #2547d6; }')],
  },
  {
    detector: 'hover-only interaction',
    detectors: ['detectHoverOnly'],
    ruleId: 'RESP-HOVER-01',
    positive: [tsx('<div onMouseEnter={reveal}>Menu</div>', 'low')],
    negative: [tsx('<div role="button" onClick={open} onMouseEnter={reveal}>Menu</div>')],
  },
  {
    detector: 'focus stealing',
    detectors: ['detectAutofocus'],
    ruleId: 'A11Y-KEYBOARD-01',
    positive: [tsx('<input autoFocus />', 'medium')],
    negative: [tsx('<input ref={fieldRef} />')],
  },
  {
    detector: 'heading hierarchy',
    detectors: ['detectHeadingOrder'],
    ruleId: 'A11Y-HEADING-01',
    positive: [tsx('<><h1>Title</h1><h3>Skipped level</h3></>', 'medium')],
    negative: [tsx('<><h1>Title</h1><h2>Section</h2></>')],
  },
  {
    detector: 'document language',
    detectors: ['detectDocumentLanguage'],
    ruleId: 'A11Y-LANG-01',
    positive: [{ source: '<html><body>Content</body></html>', filePath: 'index.html', confidence: 'high', severity: 'major' }],
    negative: [{ source: '<html lang="en"><body>Content</body></html>', filePath: 'index.html' }],
  },
  {
    detector: 'keyboard handler semantics',
    detectors: ['detectNonInteractiveKeyHandlers'],
    ruleId: 'A11Y-KEYBOARD-02',
    positive: [tsx('<div onKeyDown={handleKey}>Open</div>', 'medium')],
    negative: [tsx('<button onKeyDown={handleKey}>Open</button>')],
  },
  {
    detector: 'scrollable region review cue',
    detectors: ['detectScrollableRegions'],
    ruleId: 'A11Y-SCROLL-01',
    positive: [css('.reader { max-height: 20rem; overflow-y: auto; }', 'low')],
    negative: [css('.frame { overflow: hidden; }')],
  },
];

function scan(sample: Sample): ScanFinding[] {
  resetScanIds();
  const context: DetectorContext = {
    filePath: sample.filePath,
    source: sample.source,
    lines: sample.source.split('\n'),
  };
  return DETECTORS.flatMap((detector) => detector(context));
}

describe('detector calibration matrix', () => {
  it('covers every registered detector function, including paired detectors sharing a rule', () => {
    const covered = fixtures.flatMap((fixture) => fixture.detectors).sort();
    expect(new Set(covered).size).toBe(DETECTORS.length);
    expect(covered).toEqual(DETECTORS.map((detector) => detector.name).sort());
  });

  for (const fixture of fixtures) {
    it(fixture.detector + ' detects positive examples and passes negative controls', () => {
      for (const sample of fixture.positive) {
        const finding = scan(sample).find((item) => item.ruleId === fixture.ruleId);
        expect(finding, fixture.detector + ' positive fixture').toBeDefined();
        if (sample.confidence) expect(finding?.confidence).toBe(sample.confidence);
        if (sample.severity) expect(finding?.severity).toBe(sample.severity);
        expect(finding?.patternIds.length).toBeGreaterThan(0);
        expect(finding?.remediation.length).toBeGreaterThan(10);
        expect(finding?.snippet.length).toBeGreaterThan(0);
      }
      for (const sample of fixture.negative) {
        expect(scan(sample).map((item) => item.ruleId), fixture.detector + ' negative fixture')
          .not.toContain(fixture.ruleId);
      }
    });
  }

  it('does not promote commented-out or string-literal markup into real findings', () => {
    const adversarial = scan(tsx([
      '/* <img src="/commented.png" /> */',
      'const sample = "<button><Icon /></button><img src=/hidden.png /><input autoFocus />";',
      '<div>{"<button><Icon /></button>"}</div>',
      '<button aria-label="Close"><XIcon /></button>',
    ].join('\n')));
    expect(adversarial).toEqual([]);
  });

  it('does not guess contrast for ambiguous alpha-composited colors', () => {
    const ambiguous = scan(css([
      ':root { --text: 14 21 35; --surface: 255 255 255; }',
      '.note { color: rgb(var(--text) / 0.5); background: rgb(var(--surface)); }',
    ].join('\n')));
    expect(ambiguous.map((item) => item.ruleId)).not.toContain('A11Y-CONTRAST-01');
  });
});
