#!/usr/bin/env node
/**
 * Generate the SPA sitemap from a real deployment origin (VITE_SITE_URL) and
 * the public project manifest. Without an origin, the build skips this step
 * cleanly rather than guessing a host: a wrong absolute URL would make every
 * entry in the sitemap wrong.
 *
 * The generator is wired into `npm run build`; set VITE_SITE_URL to the
 * deployed origin (with protocol, no trailing slash) to emit the file.
 * Project slugs come from `challenges/src/manifest.ts` (the same manifest the
 * `/projects/:slug` and `/apps/:slug` routes read). Import `buildSitemapXml`
 * / `loadProjectSlugs` for testing — the CLI only runs when executed directly.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

/** Every public application route (mirrors src/App.tsx). */
export const STATIC_PATHS = [
  '/',
  '/about',
  '/projects',
  '/apps',
  '/skills',
  '/journey',
  '/approach',
  '/operations',
  '/contact',
  '/system',
  '/synapsehub',
  '/privacy',
  '/terms',
  '/refund',
  '/cookies',
];

/* Seed tuples in `challenges/src/manifest.ts`: `  ['slug', 'Title', …],` */
const PROJECT_SLUG = /^ {2}\['([^']+)'/gm;

/**
 * Every public project route, read from the TypeScript manifest so the sitemap
 * cannot drift from the app. The manifest stays intentionally static and
 * explicit; a missing file is a build error, not a silent empty sitemap.
 */
export function loadProjectSlugs() {
  const source = readFileSync(
    resolve(here, '../challenges/src/manifest.ts'),
    'utf8',
  );
  const slugs = [...source.matchAll(PROJECT_SLUG)].map(([, slug]) => slug);
  if (slugs.length === 0) {
    throw new Error('No project slugs found in challenges/src/manifest.ts');
  }
  if (new Set(slugs).size !== slugs.length) {
    throw new Error('Duplicate project slug found in challenges/src/manifest.ts');
  }
  return slugs;
}

/** Build the sitemap XML for a set of paths under `origin` (no trailing slash). */
export function buildSitemapXml(origin, paths) {
  const body = paths
    .map(
      (path) =>
        `  <url>\n    <loc>${origin}${path}</loc>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

function main() {
  const origin = (process.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');
  if (!origin) {
    console.warn(
      'generate-sitemap: VITE_SITE_URL is not set, skipping sitemap generation.',
    );
    return;
  }
  if (!/^https?:\/\//.test(origin)) {
    throw new Error(
      'VITE_SITE_URL must start with http:// or https:// (example: https://example.com)',
    );
  }

  const slugs = loadProjectSlugs();
  const paths = [
    ...STATIC_PATHS,
    ...slugs.map((slug) => `/projects/${slug}`),
    ...slugs.map((slug) => `/apps/${slug}`),
  ];
  const xml = buildSitemapXml(origin, paths);
  const outFile = resolve(here, '../public/sitemap.xml');
  writeFileSync(outFile, xml);
  console.log(
    `Wrote sitemap.xml with ${paths.length} URLs from ${slugs.length} projects.`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main();
}
