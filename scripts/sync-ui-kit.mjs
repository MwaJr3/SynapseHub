#!/usr/bin/env node
// Copy shared/ui-kit into each product frontend (each deploys from its own root, so it cannot import the kit).
//   node scripts/sync-ui-kit.mjs            write copies, add missing deps, add the CSS import
//   node scripts/sync-ui-kit.mjs --check    exit 1 on any drift (no writes)
//   node scripts/sync-ui-kit.mjs <frontend-dir> ...   limit to specific frontends
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const KIT = join(ROOT, 'shared/ui-kit');
const manifest = JSON.parse(readFileSync(join(KIT, 'manifest.json'), 'utf8'));
const EXT = { 'src/components/ui': 'tsx', 'src/lib': 'ts', 'src/styles': 'css' };

export function frontends() {
  const out = [];
  for (const company of readdirSync(join(ROOT, 'companies'), { withFileTypes: true })) {
    if (!company.isDirectory()) continue;
    const dir = join(ROOT, 'companies', company.name);
    for (const app of readdirSync(dir, { withFileTypes: true })) {
      const fe = join(dir, app.name, 'frontend');
      const rel = relative(ROOT, fe);
      if (app.isDirectory() && existsSync(join(fe, 'package.json')) && !manifest.excludeFrontends.includes(rel)) out.push(fe);
    }
  }
  return out.sort();
}

export function kitFiles() {
  const files = [];
  for (const [dir, names] of Object.entries(manifest.files)) {
    for (const n of names) files.push({ dest: `${dir}/${n}.${EXT[dir]}`, text: readFileSync(join(KIT, dir, `${n}.${EXT[dir]}`), 'utf8') });
  }
  return files;
}

function cssEntry(fe) {
  const src = join(fe, 'src');
  for (const dir of [src, join(src, 'styles')]) {
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) {
      if (f.endsWith('.css') && f !== 'ui-kit.css' && /@import\s+["']tailwindcss["']/.test(readFileSync(join(dir, f), 'utf8'))) return join(dir, f);
    }
  }
  return null;
}

const importLine = (css, fe) => `@import "${relative(dirname(css), join(fe, 'src/styles/ui-kit.css')).replace(/\\/g, '/').replace(/^(?!\.)/, './')}";`;

export const conflicts = [];

export function syncOne(fe, check) {
  const problems = [];
  for (const f of kitFiles()) {
    const p = join(fe, f.dest);
    const cur = existsSync(p) ? readFileSync(p, 'utf8') : null;
    if (cur !== null && cur !== f.text && !cur.includes('ui-kit')) {
      // An app's own file lives at this path: never overwrite it.
      problems.push(`CONFLICT ${f.dest} exists and is not a kit copy (left untouched)`);
      conflicts.push(`${relative(ROOT, fe)}/${f.dest}`);
      continue;
    }
    if (cur !== f.text) {
      problems.push(`${f.dest} ${cur === null ? 'missing' : 'differs'}`);
      if (!check) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, f.text); }
    }
  }
  const pkgPath = join(fe, 'package.json');
  const raw = readFileSync(pkgPath, 'utf8');
  const pkg = JSON.parse(raw);
  const missing = Object.keys(manifest.dependencies).filter((d) => !(pkg.dependencies?.[d] ?? pkg.devDependencies?.[d]));
  if (missing.length) {
    problems.push(`package.json lacks ${missing.join(', ')}`);
    if (!check) {
      pkg.dependencies = { ...(pkg.dependencies ?? {}) };
      for (const d of missing) pkg.dependencies[d] = manifest.dependencies[d];
      pkg.dependencies = Object.fromEntries(Object.entries(pkg.dependencies).sort(([a], [b]) => a.localeCompare(b)));
      writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + (raw.endsWith('\n') ? '\n' : ''));
    }
  }
  const css = cssEntry(fe);
  if (!css) problems.push('no stylesheet with @import "tailwindcss" found');
  else {
    const text = readFileSync(css, 'utf8');
    const IMPORT_LINE = importLine(css, fe);
    if (!text.includes('ui-kit.css')) {
      problems.push(`${relative(fe, css)} does not import ui-kit.css`);
      if (!check) writeFileSync(css, text.replace(/(@import\s+["']tailwindcss["'];?[^\n]*\n)/, `$1${IMPORT_LINE}\n`));
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const targets = args.filter((a) => !a.startsWith('--')).map((a) => resolve(a));
  const list = targets.length ? targets : frontends();
  let drift = 0;
  for (const fe of list) {
    const problems = syncOne(fe, check);
    if (problems.length) { drift += 1; console.log(`${relative(ROOT, fe)}: ${problems.join('; ')}`); }
  }
  if (conflicts.length) console.log(`CONFLICTS (resolve by hand):\n  ${conflicts.join('\n  ')}`);
  console.log(check ? (drift ? `${drift} frontend(s) out of sync` : 'all frontends in sync') : `synced ${list.length} frontend(s)`);
  process.exit((check && drift) || conflicts.length ? 1 : 0);
}
