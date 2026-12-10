// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Board } from './Board';
import { EvalBar } from './EvalBar';
import { START_FEN } from './gameModel';

describe('Board markup', () => {
  const html = renderToStaticMarkup(<Board fen={START_FEN} marker={{ square: 'e4', cls: 'blunder' }} />);
  it('is a labelled grid with 64 named cells and one tab stop', () => {
    expect(html).toContain('role="grid"');
    expect((html.match(/role="gridcell"/g) ?? []).length).toBe(64);
    expect((html.match(/tabindex="0"/g) ?? []).length).toBe(1);
    expect(html).toContain('aria-label="e1, white king"');
  });
  it('markers have a text symbol and accessible name', () => {
    expect(html).toContain('??');
    expect(html).toContain('blunder marker');
  });
});

describe('EvalBar', () => {
  it('shows an explicit message without a score', () => {
    expect(renderToStaticMarkup(<EvalBar score={null} source={null} />)).toContain('No evaluation');
  });
  it('labels source', () => {
    const h = renderToStaticMarkup(<EvalBar score={{ cp: 120, mate: null }} source="test engine" />);
    expect(h).toContain('Source: test engine');
    expect(h).toContain('White is better');
  });
});


describe('Board promotion focus management', () => {
  it('moves focus into the promotion dialog, traps backwards tab, and restores the source square on cancel', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);

    await act(async () => {
      root.render(<Board fen="7k/P7/8/8/8/8/8/7K w - - 0 1" onMove={() => undefined} />);
    });

    const source = host.querySelector<HTMLButtonElement>('[data-square="a7"]');
    const destination = host.querySelector<HTMLButtonElement>('[data-square="a8"]');
    expect(source).not.toBeNull();
    expect(destination).not.toBeNull();

    await act(async () => source!.click());
    await act(async () => destination!.click());

    const dialog = host.querySelector<HTMLElement>('[role="dialog"]');
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    const options = dialog?.querySelectorAll<HTMLButtonElement>('button');
    expect(options?.length).toBe(5);
    expect(document.activeElement).toBe(options?.[0]);

    await act(async () => {
      options![0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    });
    expect(document.activeElement).toBe(options?.[4]);

    await act(async () => options![4]!.click());
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(source);

    await act(async () => root.unmount());
    host.remove();
  });
});
