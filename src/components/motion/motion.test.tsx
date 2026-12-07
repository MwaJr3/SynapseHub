import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ScrollProgress } from '@/components/motion/ScrollProgress';
import { SpotlightCard } from '@/components/motion/SpotlightCard';

/**
 * Reduced-motion behaviour for the motion components: the progress bar and
 * the spotlight glow are hidden by CSS, and the spotlight card must stop
 * tracking the pointer — not merely hold a still glow — when the user asks
 * for reduced motion.
 */

// Path from the workspace root (vitest's cwd). A literal
// `new URL('./motion.css', import.meta.url)` would be rewritten by Vite's
// asset pipeline into a dev-server http:// URL, which node:fs cannot read.
const motionCss = readFileSync(
  resolve(process.cwd(), 'src/components/motion/motion.css'),
  'utf8',
);

function stubMatchMedia(reduced: boolean): ReturnType<typeof vi.spyOn> {
  return vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: reduced,
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList);
}

describe('ScrollProgress', () => {
  it('renders its progress element and removes it from the layout under reduced motion', () => {
    const { container } = render(<ScrollProgress />);
    expect(container.querySelector('.motion-progress')).not.toBeNull();
    expect(motionCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.motion-progress\s*\{\s*display:\s*none/,
    );
  });
});

describe('SpotlightCard', () => {
  it('keeps pointer tracking active when motion is allowed', () => {
    const matchMedia = stubMatchMedia(false);
    try {
      const { container } = render(
        <SpotlightCard>
          <p>content</p>
        </SpotlightCard>,
      );
      const card = container.querySelector('.spotlight-card');
      expect(card).not.toBeNull();

      fireEvent.pointerMove(card as Element, { clientX: 40, clientY: 25 });

      const style = (card as HTMLElement).style;
      expect(style.getPropertyValue('--spot-x')).not.toBe('');
      expect(style.getPropertyValue('--spot-y')).not.toBe('');
    } finally {
      matchMedia.mockRestore();
    }
  });

  it('disables pointer tracking under prefers-reduced-motion', () => {
    const matchMedia = stubMatchMedia(true);
    try {
      const { container } = render(
        <SpotlightCard>
          <p>content</p>
        </SpotlightCard>,
      );
      const card = container.querySelector('.spotlight-card');
      expect(card).not.toBeNull();

      fireEvent.pointerMove(card as Element, { clientX: 40, clientY: 25 });

      const style = (card as HTMLElement).style;
      expect(style.getPropertyValue('--spot-x')).toBe('');
      expect(style.getPropertyValue('--spot-y')).toBe('');
    } finally {
      matchMedia.mockRestore();
    }
  });

  it('hides the glow layer itself under reduced motion', () => {
    const reduceStart = motionCss.lastIndexOf(
      '@media (prefers-reduced-motion: reduce)',
    );
    expect(reduceStart).toBeGreaterThan(-1);
    const reduceBlock = motionCss.slice(reduceStart);
    expect(reduceBlock).toMatch(
      /\.spotlight-card__glow\s*\{\s*display:\s*none/,
    );
  });
});
