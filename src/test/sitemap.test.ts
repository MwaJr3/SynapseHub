import { describe, expect, it } from 'vitest';
// @ts-expect-error — plain ESM build script without type declarations.
import { STATIC_PATHS, buildSitemapXml, loadProjectSlugs } from '../../scripts/generate-sitemap.mjs';

/**
 * The sitemap is generated, so test the output contract: every public route
 * of the SPA appears exactly once, dead routes do not, and the manifest slug
 * set (validated by the generator) stays in sync with `src/App.tsx`.
 */

const ORIGIN = 'https://portfolio.example';

describe('sitemap generator', () => {
  it('lists every public application route', () => {
    const xml = buildSitemapXml(ORIGIN, STATIC_PATHS);

    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');

    for (const path of STATIC_PATHS) {
      expect(xml, `missing ${path}`).toContain(`<loc>${ORIGIN}${path}</loc>`);
    }
  });

  it('includes the routes added for the portfolio polish pass and drops dead ones', () => {
    const xml = buildSitemapXml(ORIGIN, STATIC_PATHS);

    expect(STATIC_PATHS).toContain('/approach');
    expect(STATIC_PATHS).toContain('/system');
    // /ux-engine has no route in src/App.tsx — a soft-404 must not be listed.
    expect(STATIC_PATHS).not.toContain('/ux-engine');
    expect(xml).not.toContain('/ux-engine');
  });

  it('covers every project manifest slug exactly twice (project + app)', () => {
    const slugs = loadProjectSlugs();
    expect(slugs).toHaveLength(60);
    expect(new Set(slugs).size).toBe(60);

    const paths = [
      ...STATIC_PATHS,
      ...slugs.map((slug: string) => `/projects/${slug}`),
      ...slugs.map((slug: string) => `/apps/${slug}`),
    ];
    const xml = buildSitemapXml(ORIGIN, paths);
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc);
    expect(locs).toHaveLength(paths.length);

    for (const slug of slugs) {
      expect(xml).toContain(`<loc>${ORIGIN}/projects/${slug}</loc>`);
      expect(xml).toContain(`<loc>${ORIGIN}/apps/${slug}</loc>`);
    }
  });

  it('builds one well-formed url entry per path', () => {
    const xml = buildSitemapXml(ORIGIN, ['/a', '/b']);
    const entries = xml.match(/<url>/g) ?? [];
    expect(entries).toHaveLength(2);
    expect(xml).not.toContain('undefined');
    expect(xml.trimEnd().endsWith('</urlset>')).toBe(true);
  });
});
