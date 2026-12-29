import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { Markdown } from '@/components/ui/Markdown';
import prdSource from '../../../docs/PRD.md?raw';
import interactionSource from '../../../docs/INTERACTION_DESIGN.md?raw';
import deploymentSource from '../../../docs/DEPLOYMENT.md?raw';

/**
 * The documentation renderer must faithfully reproduce the source documents.
 * These tests guard the three structural properties that were broken before
 * the fix: GFM tables (recognised from the alignment row within the block),
 * fenced code blocks that contain blank lines (consumed by an open/close state
 * machine, not split on blank lines), and nested/indented list items (matched
 * regardless of leading indentation).
 */

function renderHtml(source: string): string {
  const { container } = render(<Markdown source={source} />);
  return container.innerHTML;
}

describe('Markdown renderer — tables', () => {
  it('renders every GFM table in the PRD, not a raw-pipe paragraph', () => {
    const html = renderHtml(prdSource);
    // The PRD contains three tables (Goals, Risks & mitigations, plus one more).
    expect(html).toContain('<table>');
    expect((html.match(/<table>/g) ?? []).length).toBeGreaterThanOrEqual(2);
    // The Goals table header must be real cells, not literal pipes in a <p>.
    expect(html).toContain('<th>Goal</th>');
    expect(html).toContain('<th>Success measure</th>');
    // No table row should leak as a paragraph containing a pipe-delimited line.
    expect(html).not.toMatch(/<p>\|/);
  });

  it('renders the environment-variable table in the deployment guide', () => {
    const html = renderHtml(deploymentSource);
    expect(html).toContain('<table>');
    expect(html).toContain('<th>Variable</th>');
    expect(html).toContain('<th>Effect</th>');
  });

  it('renders the composition-map table in the interaction design doc', () => {
    const html = renderHtml(interactionSource);
    expect(html).toContain('<table>');
    expect(html).toContain('<th>Where</th>');
    expect(html).toContain('<th>Motion in play</th>');
  });

  it('escapes cell content so markup cannot break out of the table', () => {
    const html = renderHtml('| A | B |\n| --- | --- |\n| `<x>` | **bold** |');
    expect(html).toContain('<td><code>&lt;x&gt;</code></td>');
    expect(html).toContain('<td><strong>bold</strong></td>');
  });
});

describe('Markdown renderer — fenced code blocks', () => {
  it('renders every fenced block, including those with internal blank lines', () => {
    const html = renderHtml(deploymentSource);
    // DEPLOYMENT.md has 10 fenced blocks. Two contain internal blank lines; the
    // pre-fix parser split those and lost the content. Both must render now.
    const fenceCount = (deploymentSource.match(/^```/gm) || []).length / 2;
    const preCount = (html.match(/<pre><code>/g) || []).length;
    expect(preCount).toBe(fenceCount);
    expect(fenceCount).toBe(10);
  });

  it('preserves blank lines and content inside a fenced block', () => {
    const src = '```bash\nline one\n\nline three\n```';
    const html = renderHtml(src);
    expect(html).toContain('<pre><code>line one\n\nline three</code></pre>');
  });

  it('escapes code content rather than interpreting it as HTML', () => {
    const html = renderHtml('```\n<script>alert(1)</script>\n```');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
  });

  it('honours an optional language label on the opening fence', () => {
    const html = renderHtml('```json\n{"a": 1}\n```');
    expect(html).toContain('<pre><code>{"a": 1}</code></pre>');
  });
});

describe('Markdown renderer — lists', () => {
  it('renders nested list items, not just column-zero items', () => {
    // A valid list block: the parent is itself a list item, the children are
    // indented underneath it (no intervening paragraph line).
    const src = '- Top item\n  - nested one\n  - nested two\n- Other item';
    const html = renderHtml(src);
    expect(html).toContain('<li>nested one</li>');
    expect(html).toContain('<li>nested two</li>');
    // The nested items must live inside a nested list, not be dropped.
    expect(html).toMatch(/<ul>.*<li>nested one<\/li>/s);
  });

  it('renders ordered lists with numbered markers', () => {
    const html = renderHtml('1. first\n2. second');
    expect(html).toContain('<ol>');
    expect(html).toContain('<li>first</li>');
    expect(html).toContain('<li>second</li>');
  });

  it('keeps a second-level ordered list nested under its parent', () => {
    const src = '1. parent\n   1. child a\n   2. child b\n2. sibling';
    const html = renderHtml(src);
    expect(html).toContain('<li>child a</li>');
    expect(html).toContain('<li>child b</li>');
    // Two ordered lists: the parent and the nested one.
    expect((html.match(/<ol>/g) ?? []).length).toBeGreaterThanOrEqual(2);
  });
});

describe('Markdown renderer — inline + blocks', () => {
  it('renders headings, bold, italic and inline code', () => {
    const html = renderHtml('## Heading\n\nSome **bold** and *italic* and `code` text.');
    expect(html).toContain('<h2>Heading</h2>');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>italic</em>');
    expect(html).toContain('<code>code</code>');
  });

  it('renders blockquotes and horizontal rules', () => {
    const html = renderHtml('> A quoted line\n\n---');
    expect(html).toContain('<blockquote>A quoted line</blockquote>');
    // React normalises void elements; <hr> renders without the self-closing slash.
    expect(html).toMatch(/<hr>/);
  });

  it('renders links with safe rel attributes', () => {
    const html = renderHtml('See [the site](https://example.com/page) here.');
    expect(html).toContain('href="https://example.com/page"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('escapes text so injected markup cannot escape the allow-list', () => {
    const html = renderHtml('literal <b> not bold');
    expect(html).toContain('&lt;b&gt;');
    expect(html).not.toContain('<b>');
  });
});
