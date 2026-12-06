import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Colour-contrast audit.
 *
 * Two layers:
 *  1. The design-token system in src/styles/index.css — every text token is
 *     checked against every surface in all six scopes (light/dark ×
 *     surface/quiet/contrast) at WCAG AA (4.5:1, or 3:1 for the focus ring).
 *  2. The handful of deliberate hardcoded colours (hero artwork, the
 *     SynapseHub workspace chrome, the offline banner) that sit outside the
 *     token system, so a future edit that dips below AA fails here rather
 *     than in a browser audit.
 *
 * jsdom cannot compute rendered colours (axe's colour-contrast rule is
 * disabled there), which is exactly why this test reasons about the source
 * values directly.
 */

const read = (relative: string) =>
  readFileSync(fileURLToPath(new URL(relative, import.meta.url)), 'utf8');

const indexCss = read('../styles/index.css');
const portfolioCss = read('../styles/portfolio.css');
const synapseCss = read('../features/synapsehub/synapsehub.css');
const decorCss = read('../components/decor/decor.css');

function extractBlock(source: string, selector: string): string {
  const start = source.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`selector not found: ${selector}`);
  const open = source.indexOf('{', start);
  let depth = 0;
  let i = open;
  for (; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) break;
    }
  }
  return source.slice(open + 1, i);
}

function parseTokens(block: string): Record<string, [number, number, number]> {
  const tokens: Record<string, [number, number, number]> = {};
  for (const match of block.matchAll(/(--[\w-]+):\s*([\d\s]+);/g)) {
    const channels = match[2]!.trim().split(/\s+/).map(Number);
    if (channels.length === 3 && channels.every((n) => Number.isFinite(n))) {
      tokens[match[1]!] = channels as [number, number, number];
    }
  }
  return tokens;
}

function parseHex(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) =>
    parseInt(hex.slice(i, i + 2), 16),
  ) as [number, number, number];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(
  fg: [number, number, number],
  bg: [number, number, number],
): number {
  const [lighter, darker] = [relativeLuminance(fg), relativeLuminance(bg)].sort(
    (a, b) => b - a,
  );
  return (lighter! + 0.05) / (darker! + 0.05);
}

/* ---------- layer 1: design tokens ---------- */

const root = parseTokens(extractBlock(indexCss, ':root'));
const dark = parseTokens(extractBlock(indexCss, '.dark'));
const contrastTone = parseTokens(extractBlock(indexCss, "[data-tone='contrast']"));
const darkContrast = parseTokens(
  extractBlock(indexCss, ".dark [data-tone='contrast']"),
);
const quietTone = parseTokens(extractBlock(indexCss, "[data-tone='quiet']"));
const darkQuiet = parseTokens(extractBlock(indexCss, ".dark [data-tone='quiet']"));

/**
 * The cascade as a browser resolves it on an element:
 * inherited `:root` → inherited `.dark` → `[data-tone]` (specificity 0,1,0)
 * → `.dark [data-tone]` (0,2,0), which is why dark quiet/contrast scopes
 * re-apply their own surfaces on top of the tone block.
 */
const scopes: Record<string, Record<string, [number, number, number]>> = {
  'light/surface': { ...root },
  'light/quiet': { ...root, ...quietTone },
  'light/contrast': { ...root, ...contrastTone },
  'dark/surface': { ...root, ...dark },
  'dark/quiet': { ...root, ...dark, ...quietTone, ...darkQuiet },
  'dark/contrast': { ...root, ...dark, ...contrastTone, ...darkContrast },
};

const textTokens = [
  '--text',
  '--text-muted',
  '--text-subtle',
  '--accent',
  '--accent-2',
  '--caution',
];
const backgroundTokens = ['--surface', '--surface-2', '--panel', '--panel-2'];

describe('design-token contrast (WCAG AA)', () => {
  it('defines every token in every scope', () => {
    for (const [scopeName, tokens] of Object.entries(scopes)) {
      for (const token of [...textTokens, ...backgroundTokens, '--accent-ink', '--focus']) {
        expect(tokens[token], `${scopeName} missing ${token}`).toBeDefined();
      }
    }
  });

  it.each(Object.entries(scopes))(
    '%s: text tokens reach 4.5:1 on every surface',
    (_scopeName, tokens) => {
      for (const text of textTokens) {
        for (const background of backgroundTokens) {
          const ratio = contrastRatio(tokens[text]!, tokens[background]!);
          expect(
            ratio,
            `${text} on ${background} is ${ratio.toFixed(2)}:1`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
      const button = contrastRatio(tokens['--accent-ink']!, tokens['--accent']!);
      expect(button, `accent-ink on accent is ${button.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(Object.entries(scopes))(
    '%s: the focus ring clears 3:1 against its surface',
    (_scopeName, tokens) => {
      const ratio = contrastRatio(tokens['--focus']!, tokens['--surface']!);
      expect(ratio, `focus ring is ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);
    },
  );
});

/* ---------- layer 2: deliberate hardcoded colours ---------- */

function declared(source: string, pattern: RegExp, label: string): string {
  const match = source.match(pattern);
  if (!match || !match[1]) throw new Error(`could not find ${label}`);
  return match[1];
}

const hexPairs: Array<{
  name: string;
  fg: string;
  bg: string;
  minimum: number;
}> = [
  {
    name: 'hero code line numbers on the hero artwork',
    fg: declared(portfolioCss, /\.code-muted\{color:(#[0-9a-f]{6})\}/, '.code-muted'),
    bg: '#1a2822',
    minimum: 4.5,
  },
  {
    name: 'hero mini-card eyebrow on the mini card',
    fg: declared(
      portfolioCss,
      /\.mini-eyebrow\{display:block;color:(#[0-9a-f]{6})/,
      '.mini-eyebrow',
    ),
    bg: '#eef0e7',
    minimum: 4.5,
  },
  {
    name: 'footer links on the footer',
    fg: declared(
      portfolioCss,
      /\.footer-links a\{[^}]*color:(#[0-9a-f]{6})/,
      '.footer-links a',
    ),
    bg: '#17231d',
    minimum: 4.5,
  },
  {
    name: 'footer meta line on the footer',
    fg: declared(
      portfolioCss,
      /\.footer-bottom\{[^}]*color:(#[0-9a-f]{6})/,
      '.footer-bottom',
    ),
    bg: '#17231d',
    minimum: 4.5,
  },
  {
    name: 'offline banner text on its background',
    fg: declared(decorCss, /color:\s*(#[0-9a-f]{6});/, 'dx-offline colour'),
    bg: declared(decorCss, /background:\s*(#[0-9a-f]{6});/, 'dx-offline background'),
    minimum: 4.5,
  },
  {
    name: 'SynapseHub workspace muted text (light) on its background',
    fg: '#627080',
    bg: '#f7f8fa',
    minimum: 4.5,
  },
  {
    name: 'SynapseHub workspace muted text (light) on its panel',
    fg: '#627080',
    bg: '#ffffff',
    minimum: 4.5,
  },
  {
    name: 'SynapseHub workspace muted text (dark) on its background',
    fg: '#a6b6c2',
    bg: '#151d24',
    minimum: 4.5,
  },
  {
    name: 'SynapseHub workspace muted text (dark) on its panel',
    fg: '#a6b6c2',
    bg: '#1c2730',
    minimum: 4.5,
  },
  {
    name: 'SynapseHub focus ring (light) against its background',
    fg: declared(
      synapseCss,
      /\.sh-app :focus-visible \{\s*outline: 3px solid (#[0-9a-f]{6})/,
      'sh focus outline',
    ),
    bg: '#f7f8fa',
    minimum: 3,
  },
  {
    name: 'SynapseHub focus ring (dark) against its background',
    fg: declared(
      synapseCss,
      /\.sh-app :focus-visible \{\s*outline: 3px solid (#[0-9a-f]{6})/,
      'sh focus outline',
    ),
    bg: '#151d24',
    minimum: 3,
  },
];

describe('hardcoded colour contrast (WCAG AA)', () => {
  it.each(hexPairs)('$name meets $minimum:1', ({ fg, bg, minimum }) => {
    const ratio = contrastRatio(parseHex(fg), parseHex(bg));
    expect(
      ratio,
      `${fg} on ${bg} is ${ratio.toFixed(2)}:1 (needs ${minimum})`,
    ).toBeGreaterThanOrEqual(minimum);
  });

  it('the SynapseHub topbar separator uses its themed muted token', () => {
    expect(synapseCss).toMatch(/\.sh-topbar span span \{[^}]*var\(--sh-muted\)/);
  });
});
