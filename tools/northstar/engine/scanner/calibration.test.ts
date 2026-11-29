import { describe, expect, it } from 'vitest';
import { DETECTORS } from './detectors';
import { resetScanIds } from './builder';
import type { DetectorContext, ScanFinding } from './types';

interface CalibrationFixture {
  detector: string;
  ruleId: string;
  filePath: string;
  positive: string;
  negative: string;
  confidence: 'high' | 'medium' | 'low';
}

const fixtures: CalibrationFixture[] = [
  { detector: 'focus removal', ruleId: 'A11Y-FOCUS-01', filePath: 'src/sample/styles.css', positive: '.field { outline: none; }', negative: '.field:focus-visible { outline: 2px solid #2547d6; }', confidence: 'high' },
  { detector: 'JSX touch target', ruleId: 'A11Y-TARGET-01', filePath: 'src/sample/Control.tsx', positive: '<button className="h-8 w-8">Open</button>', negative: '<button className="size-11">Open</button>', confidence: 'medium' },
  { detector: 'CSS touch target', ruleId: 'A11Y-TARGET-01', filePath: 'src/sample/styles.css', positive: '.btn { height: 32px; }', negative: '.btn { min-height: 44px; height: 32px; }', confidence: 'medium' },
  { detector: 'unlabelled input', ruleId: 'FORM-LABEL-01', filePath: 'src/sample/Form.tsx', positive: '<input type="email" />', negative: '<input type="email" aria-label="Email address" />', confidence: 'high' },
  { detector: 'nameless interactive control', ruleId: 'A11Y-NAME-01', filePath: 'src/sample/Control.tsx', positive: '<button><SearchIcon /></button>', negative: '<button aria-label="Search"><SearchIcon /></button>', confidence: 'medium' },
  { detector: 'z-index escalation', ruleId: 'TOKEN-ELEVATION-01', filePath: 'src/sample/Control.tsx', positive: '<div className="z-[9999]" />', negative: '<div className="z-40" />', confidence: 'high' },
  { detector: 'off-scale spacing', ruleId: 'TOKEN-SPACING-01', filePath: 'src/sample/Control.tsx', positive: '<div className="p-[13px]" />', negative: '<div className="p-4" />', confidence: 'medium' },
  { detector: 'motion duration', ruleId: 'MOTION-DURATION-01', filePath: 'src/sample/Control.tsx', positive: '<div className="duration-[700ms]" />', negative: '<div className="duration-200" />', confidence: 'high' },
  { detector: 'reduced-motion fallback', ruleId: 'MOTION-REDUCED-01', filePath: 'src/sample/styles.css', positive: '.card { transition: transform 200ms ease-out; }', negative: '.card { transition: transform 200ms ease-out; } @media (prefers-reduced-motion: reduce) { .card { transition: none; } }', confidence: 'high' },
  { detector: 'contrast pair', ruleId: 'A11Y-CONTRAST-01', filePath: 'src/sample/styles.css', positive: '.faint { color: #9fb0d8; background: #f4f7ff; }', negative: '.clear { color: #ffffff; background: #2547d6; }', confidence: 'high' },
  { detector: 'hover-only action', ruleId: 'RESP-HOVER-01', filePath: 'src/sample/Control.tsx', positive: '<div onMouseEnter={reveal}>Menu</div>', negative: '<div role="button" onClick={open} onMouseEnter={reveal}>Menu</div>', confidence: 'low' },
  { detector: 'image alternative text', ruleId: 'A11Y-NAME-01', filePath: 'src/sample/Media.tsx', positive: '<img src="/chart.png" />', negative: '<img src="/chart.png" alt="" />', confidence: 'high' },
  { detector: 'autofocus', ruleId: 'A11Y-KEYBOARD-01', filePath: 'src/sample/Form.tsx', positive: '<input autoFocus />', negative: '<input />', confidence: 'medium' },
  { detector: 'heading order', ruleId: 'A11Y-HEADING-01', filePath: 'src/sample/Page.tsx', positive: '<><h1>Title</h1><h3>Skipped level</h3></>', negative: '<><h1>Title</h1><h2>Section</h2></>', confidence: 'medium' },
  { detector: 'document language', ruleId: 'A11Y-LANG-01', filePath: 'index.html', positive: '<html><body>Content</body></html>', negative: '<html lang="en"><body>Content</body></html>', confidence: 'high' },
  { detector: 'keyboard handler on generic element', ruleId: 'A11Y-KEYBOARD-02', filePath: 'src/sample/Control.tsx', positive: '<div onKeyDown={handleKey}>Open</div>', negative: '<button onKeyDown={handleKey}>Open</button>', confidence: 'medium' },
  { detector: 'scrollable region review cue', ruleId: 'A11Y-SCROLL-01', filePath: 'src/sample/styles.css', positive: '.reader { max-height: 20rem; overflow-y: auto; }', negative: '.frame { overflow: hidden; }', confidence: 'low' },
];

function scan(source: string, filePath: string): ScanFinding[] {
  resetScanIds();
  const context: DetectorContext = { filePath, source, lines: source.split('\\n') };
  return DETECTORS.flatMap((detector) => detector(context));
}

describe('detector calibration matrix', () => {
  it('keeps an explicit positive, negative and confidence fixture for every detector', () => {
    expect(fixtures).toHaveLength(DETECTORS.length);
    expect(new Set(fixtures.map((fixture) => fixture.detector)).size).toBe(DETECTORS.length);
  });

  for (const fixture of fixtures) {
    it(`detects ${fixture.detector} without flagging its compliant control`, () => {
      const positive = scan(fixture.positive, fixture.filePath).filter((finding) => finding.ruleId === fixture.ruleId);
      const negative = scan(fixture.negative, fixture.filePath).filter((finding) => finding.ruleId === fixture.ruleId);
      expect(positive.length, `${fixture.detector} positive fixture`).toBeGreaterThan(0);
      expect(positive[0]?.confidence, `${fixture.detector} confidence must stay calibrated`).toBe(fixture.confidence);
      expect(negative, `${fixture.detector} compliant fixture must not trigger`).toEqual([]);
    });
  }
});
