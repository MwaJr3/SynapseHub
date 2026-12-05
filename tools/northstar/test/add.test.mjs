import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { add, magicuiNames, vendoredNames } from '../lib/add.mjs';

const quiet = () => {};

test('add magicui copies the named components with licence, utils and keyframes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-'));
  assert.equal(add(['magicui', 'blur-fade', 'marquee', dir], quiet), 0);
  const out = path.join(dir, 'components', 'magicui');
  for (const f of ['blur-fade.tsx', 'marquee.tsx', 'utils.ts', 'magicui.css', 'LICENSE']) assert.ok(fs.existsSync(path.join(out, f)), f);
  assert.ok(!fs.readFileSync(path.join(out, 'marquee.tsx'), 'utf8').includes('@/lib/utils'), 'imports are rewritten to ./utils');
});

test('add magicui refuses unknown names and writes nothing', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-'));
  assert.equal(add(['magicui', 'not-a-thing', dir], quiet), 2);
  assert.ok(!fs.existsSync(path.join(dir, 'components')));
});

test('every vendored component is MIT-licensed, listed, and relies only on known keyframes', () => {
  const css = fs.readFileSync(new URL('../vendor/magicui/magicui.css', import.meta.url), 'utf8');
  assert.match(fs.readFileSync(new URL('../vendor/magicui/LICENSE', import.meta.url), 'utf8'), /MIT License/);
  for (const name of magicuiNames()) {
    const src = fs.readFileSync(new URL(`../vendor/magicui/${name}.tsx`, import.meta.url), 'utf8');
    for (const m of src.matchAll(/animate-([a-z-]+)/g)) {
      if (['marquee', 'marquee-vertical', 'shiny-text', 'shine'].includes(m[1])) assert.ok(css.includes(`--animate-${m[1]}`), `${name} needs --animate-${m[1]}`);
    }
  }
});

test('add decor copies the dependency-free kit', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-'));
  assert.equal(add(['decor', dir], quiet), 0);
  assert.ok(fs.existsSync(path.join(dir, 'decor', 'index.tsx')));
});

test('component installation creates a missing target root safely', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-missing-root-'));
  const target = path.join(parent, 'new-project', 'nested');
  assert.equal(add(['magicui', 'blur-fade', target], quiet), 0);
  assert.ok(fs.existsSync(path.join(target, 'components', 'magicui', 'blur-fade.tsx')));
});

test('add cult-ui copies components with licence and helper, and lists its names', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-'));
  assert.equal(add(['cult-ui', 'texture-card', 'edge-blur', dir], quiet), 0);
  const out = path.join(dir, 'components', 'cult-ui');
  for (const f of ['texture-card.tsx', 'edge-blur.tsx', 'utils.ts', 'LICENSE']) assert.ok(fs.existsSync(path.join(out, f)), f);
  assert.match(fs.readFileSync(path.join(out, 'LICENSE'), 'utf8'), /MIT License/);
  assert.equal(add(['cult-ui', 'nope', dir], quiet), 2);
  assert.deepEqual(vendoredNames('cult-ui').length, 6);
});


test('component installation is idempotent and preserves identical existing files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-idempotent-'));
  assert.equal(add(['magicui', 'blur-fade', dir], quiet), 0);
  const out = path.join(dir, 'components', 'magicui');
  const before = fs.readFileSync(path.join(out, 'blur-fade.tsx'), 'utf8');
  assert.equal(add(['magicui', 'blur-fade', dir], quiet), 0);
  assert.equal(fs.readFileSync(path.join(out, 'blur-fade.tsx'), 'utf8'), before);
});

test('component installation refuses conflicts before writing any companion files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-conflict-'));
  const out = path.join(dir, 'components', 'magicui');
  fs.mkdirSync(out, { recursive: true });
  const conflict = path.join(out, 'marquee.tsx');
  fs.writeFileSync(conflict, '/* user-owned component */\\n');
  assert.equal(add(['magicui', 'blur-fade', 'marquee', dir], quiet), 2);
  assert.equal(fs.readFileSync(conflict, 'utf8'), '/* user-owned component */\\n');
  assert.ok(!fs.existsSync(path.join(out, 'blur-fade.tsx')), 'no earlier component is partially installed');
  assert.ok(!fs.existsSync(path.join(out, 'utils.ts')), 'shared helper is not partially installed');
  assert.ok(!fs.existsSync(path.join(out, 'LICENSE')), 'licence is not partially installed');
});


test('component installation refuses to follow a symlinked destination directory', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-symlink-'));
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-outside-'));
  fs.symlinkSync(outside, path.join(dir, 'components'), 'dir');
  assert.equal(add(['magicui', 'blur-fade', dir], quiet), 2);
  assert.ok(!fs.existsSync(path.join(outside, 'magicui', 'blur-fade.tsx')));
  assert.ok(!fs.existsSync(path.join(outside, 'magicui', 'LICENSE')));
});


test('component installation rejects a symlink supplied as the target root', () => {
  const link = path.join(os.tmpdir(), 'ns-add-root-link-' + process.pid);
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-root-outside-'));
  try {
    fs.symlinkSync(outside, link, 'dir');
    assert.equal(add(['magicui', 'blur-fade', link], quiet), 2);
    assert.ok(!fs.existsSync(path.join(outside, 'components', 'magicui', 'blur-fade.tsx')));
  } finally {
    fs.rmSync(link, { force: true });
    fs.rmSync(outside, { recursive: true, force: true });
  }
});

test('component installation allows a symlinked ancestor outside the requested root', () => {
  const realParent = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-real-parent-'));
  const alias = path.join(os.tmpdir(), 'ns-add-parent-alias-' + process.pid);
  const targetRoot = path.join(alias, 'project');
  try {
    fs.symlinkSync(realParent, alias, 'dir');
    assert.equal(add(['magicui', 'blur-fade', targetRoot], quiet), 0);
    assert.ok(fs.existsSync(path.join(realParent, 'project', 'components', 'magicui', 'blur-fade.tsx')));
  } finally {
    fs.rmSync(alias, { force: true });
    fs.rmSync(realParent, { recursive: true, force: true });
  }
});


test('component installation rolls back files it created before a concurrent conflict', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-add-race-'));
  const out = path.join(dir, 'components', 'magicui');
  const first = path.join(out, 'blur-fade.tsx');
  const raced = path.join(out, 'marquee.tsx');
  const originalLstat = fs.lstatSync;
  let racedChecks = 0;
  try {
    fs.lstatSync = function (target, ...args) {
      if (path.resolve(String(target)) === path.resolve(raced)) {
        racedChecks += 1;
        if (racedChecks === 3) fs.writeFileSync(raced, 'concurrent user-owned file');
      }
      return originalLstat.call(fs, target, ...args);
    };
    assert.equal(add(['magicui', 'blur-fade', 'marquee', dir], quiet), 2);
    assert.equal(fs.readFileSync(raced, 'utf8'), 'concurrent user-owned file');
    assert.ok(!fs.existsSync(first), 'files created earlier in this install are rolled back');
    assert.ok(!fs.existsSync(path.join(out, 'utils.ts')), 'shared helpers are rolled back too');
  } finally {
    fs.lstatSync = originalLstat;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

