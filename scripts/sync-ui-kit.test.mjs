import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { frontends, kitFiles, syncOne, conflicts } from './sync-ui-kit.mjs';

const manifest = JSON.parse(readFileSync(new URL('../shared/ui-kit/manifest.json', import.meta.url), 'utf8'));

test('every frontend carries an identical copy of the kit (run scripts/sync-ui-kit.mjs to fix)', () => {
  for (const fe of frontends()) {
    assert.deepEqual(syncOne(fe, true), [], fe);
  }
});

test('copied components carry source URL pinned to a commit, a licence note and their local changes', () => {
  for (const f of kitFiles().filter((k) => k.dest.startsWith('src/components/ui/'))) {
    assert.match(f.text, /^\/\/ Copied from (Magic UI|cult-ui) \(MIT\)/, f.dest);
    assert.match(f.text, /\/\/ Source: https:\/\/github\.com\/(magicuidesign\/magicui|nolly-studio\/cult-ui)\/blob\/[0-9a-f]{40}\//, f.dest);
    assert.match(f.text, /\/\/ Local changes:/, f.dest);
    assert.ok(!f.text.includes('@/lib/utils'), `${f.dest} still imports the upstream alias`);
  }
  for (const l of ['magicui-MIT.md', 'cult-ui-MIT.md']) {
    assert.match(readFileSync(new URL(`../shared/ui-kit/LICENSES/${l}`, import.meta.url), 'utf8'), /MIT License/);
  }
});

test('perpetual or entrance animations respect prefers-reduced-motion', () => {
  const by = Object.fromEntries(kitFiles().map((f) => [f.dest, f.text]));
  for (const n of ['number-ticker', 'border-beam', 'blur-fade']) assert.match(by[`src/components/ui/${n}.tsx`], /useReducedMotion/, n);
  assert.match(by['src/components/ui/marquee.tsx'], /motion-reduce:animate-none/);
  assert.match(by['src/components/ui/texture-button.tsx'], /disabled:opacity-50/);
  assert.match(by['src/components/ui/direction-aware-tabs.tsx'], /reducedMotion="user"/);
  assert.match(by['src/components/ui/direction-aware-tabs.tsx'], /role="tablist"[\s\S]*role="tab"[\s\S]*aria-selected/);
});

test('sync never overwrites an app-owned file at a kit path', () => {
  const fe = mkdtempSync(join(tmpdir(), 'fe-'));
  mkdirSync(join(fe, 'src/lib'), { recursive: true });
  writeFileSync(join(fe, 'package.json'), JSON.stringify({ dependencies: {} }));
  writeFileSync(join(fe, 'src/styles.css'), '@import "tailwindcss";\n');
  writeFileSync(join(fe, 'src/lib/cn.ts'), 'export const mine = 1;\n');
  const before = conflicts.length;
  const problems = syncOne(fe, false);
  assert.ok(problems.some((p) => p.startsWith('CONFLICT src/lib/cn.ts')));
  assert.equal(conflicts.length, before + 1);
  assert.equal(readFileSync(join(fe, 'src/lib/cn.ts'), 'utf8'), 'export const mine = 1;\n');
  assert.ok(existsSync(join(fe, 'src/components/ui/number-ticker.tsx')));      // the rest still installs
  assert.match(readFileSync(join(fe, 'src/styles.css'), 'utf8'), /ui-kit\.css/);
  const pkg = JSON.parse(readFileSync(join(fe, 'package.json'), 'utf8'));
  for (const d of Object.keys(manifest.dependencies)) assert.ok(pkg.dependencies[d], d);
});
