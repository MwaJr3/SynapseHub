/**
 * `northstar add <set> [names…] <srcDir>` — copy decorative components into an app.
 *
 *   northstar add decor <srcDir>              the dependency-free kit (default set)
 *   northstar add magicui <name…> <srcDir>    vendored magicui components (optional set)
 *   northstar add cult-ui <name…> <srcDir>   vendored cult-ui components (optional set)
 *   northstar add <magicui|cult-ui> --list    the names that can be added
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const VENDOR = path.join(here, '..', 'vendor');
const DECOR = path.resolve(here, '..', '..', '..', 'packages', 'decor');

/** Optional vendored sets: folder under vendor/, extra files copied with them, and the peer packages. */
const SETS = {
  magicui: { extra: ['utils.ts', 'magicui.css', 'LICENSE'], deps: 'motion clsx tailwind-merge', css: true },
  'cult-ui': { extra: ['utils.ts', 'LICENSE'], deps: 'motion clsx tailwind-merge class-variance-authority @radix-ui/react-slot react-use-measure', css: false },
};

export function vendoredNames(set) {
  return fs.readdirSync(path.join(VENDOR, set)).filter((f) => f.endsWith('.tsx')).map((f) => f.replace(/\.tsx$/, '')).sort();
}
export const magicuiNames = () => vendoredNames('magicui');

/** Third-party source keeps its own style; the copied source is otherwise unchanged. */
const HEADER = '/* eslint-disable -- vendored third-party component (MIT); see LICENSE in this folder */\n';

/**
 * Apply a complete copy plan only after checking every destination. Existing
 * identical files are safe to keep; differing files and symlinks are user-owned
 * state and are never overwritten. This prevents partial installs.
 */
function lstatOrNull(target) {
  try {
    return fs.lstatSync(target);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function applyCopyPlan(plan, log, rootDir) {
  const root = path.resolve(rootDir);
  const conflicts = [];
  for (const item of plan) {
    const destination = path.resolve(item.to);
    const relative = path.relative(root, destination);
    if (!relative || relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
      conflicts.push(destination);
      continue;
    }
    // Reject a symlink at the requested root or below it, but do not
    // inspect ancestors above the caller's root (e.g. macOS /var -> /private/var).
    if (lstatOrNull(root)?.isSymbolicLink()) conflicts.push(root);
    let current = destination;
    while (current !== root) {
      if (lstatOrNull(current)?.isSymbolicLink()) conflicts.push(current);
      const parent = path.dirname(current);
      if (parent === current) break;
      current = parent;
    }
    const stat = lstatOrNull(destination);
    if (!stat) continue;
    if (!stat.isFile() || stat.isSymbolicLink()) {
      conflicts.push(destination);
      continue;
    }
    if (fs.readFileSync(destination, 'utf8') !== item.content) conflicts.push(destination);
  }
  if (conflicts.length) {
    log('refusing to overwrite existing file(s): ' + conflicts.join(', '));
    return false;
  }
  const createdFiles = [];
  const createdDirectories = [];

  // Roll back only files that this invocation created and that still contain
  // the exact bytes we wrote. A concurrent writer's replacement is user-owned
  // state and must never be removed.
  const rollback = () => {
    for (const entry of createdFiles.reverse()) {
      try {
        const stat = lstatOrNull(entry.destination);
        if (stat?.isFile() && !stat.isSymbolicLink()
          && fs.readFileSync(entry.destination, 'utf8') === entry.content) {
          fs.unlinkSync(entry.destination);
        }
      } catch {
        // Preserve the original installation failure; cleanup is best-effort.
      }
    }
    for (const directory of createdDirectories.reverse()) {
      try { fs.rmdirSync(directory); } catch { /* non-empty or concurrently used */ }
    }
  };

  const ensureParentDirectories = (parent) => {
    let rootStat = lstatOrNull(root);
    if (!rootStat) {
      // Preserve the CLI contract for a new project path. Ancestors above the
      // caller's root are deliberately not tracked or removed during rollback.
      fs.mkdirSync(path.dirname(root), { recursive: true });
      try {
        fs.mkdirSync(root);
        createdDirectories.push(root);
      } catch (error) {
        if (error.code !== 'EEXIST') throw error;
      }
      rootStat = lstatOrNull(root);
    }
    if (!rootStat?.isDirectory() || rootStat.isSymbolicLink()) {
      log('refusing to write through non-directory or symlink root: ' + root);
      return false;
    }

    const missing = [];
    let current = parent;
    while (current !== root) {
      const stat = lstatOrNull(current);
      if (stat) {
        if (!stat.isDirectory() || stat.isSymbolicLink()) {
          log('refusing to write through non-directory or symlink path: ' + current);
          return false;
        }
        break;
      }
      missing.push(current);
      const next = path.dirname(current);
      if (next === current) break;
      current = next;
    }

    // Create one level at a time so rollback knows exactly which directories
    // this invocation created. EEXIST means another process won the race.
    for (const directory of missing.reverse()) {
      try {
        fs.mkdirSync(directory);
        createdDirectories.push(directory);
      } catch (error) {
        const raced = error.code === 'EEXIST' ? lstatOrNull(directory) : null;
        if (!raced?.isDirectory() || raced.isSymbolicLink()) throw error;
      }
    }
    return true;
  };

  try {
    for (const item of plan) {
      const destination = path.resolve(item.to);
      const existing = lstatOrNull(destination);
      if (existing) {
        if (!existing.isFile() || existing.isSymbolicLink() || fs.readFileSync(destination, 'utf8') !== item.content) {
          log('refusing to overwrite existing file: ' + destination);
          rollback();
          return false;
        }
        continue;
      }

      if (!ensureParentDirectories(path.dirname(destination))) {
        rollback();
        return false;
      }
      try {
        fs.writeFileSync(destination, item.content, { encoding: 'utf8', flag: 'wx' });
        createdFiles.push({ destination, content: item.content });
      } catch (error) {
        // Another process may have created the destination after preflight. An
        // identical file is an idempotent concurrent install; a different file
        // aborts the whole operation and rolls back our earlier writes.
        if (error.code === 'EEXIST') {
          const raced = lstatOrNull(destination);
          if (raced?.isFile() && !raced.isSymbolicLink() && fs.readFileSync(destination, 'utf8') === item.content) continue;
          log('refusing to overwrite existing file: ' + destination);
          rollback();
          return false;
        }
        throw error;
      }
    }
  } catch (error) {
    rollback();
    throw error;
  }
  return true;
}

function copyPlan(from, to, transform = (value) => value) {
  return { to, content: transform(fs.readFileSync(from, 'utf8')) };
}

export function add(args, log = (m) => process.stdout.write(`${m}\n`)) {
  const [set, ...rest] = args;
  if (set === 'decor') {
    const dir = rest[0];
    if (!dir) { log('usage: northstar add decor <srcDir>'); return 2; }
    const out = path.join(dir, 'decor');
    const plan = ['index.tsx', 'decor.css'].map((f) => copyPlan(path.join(DECOR, f), path.join(out, f)));
    if (!applyCopyPlan(plan, log, dir)) return 2;
    log(`copied the decor kit to ${out}`);
    log(`import './decor/decor.css';   // once, in your entry file`);
    return 0;
  }
  const config = SETS[set];
  if (config) {
    const known = vendoredNames(set);
    if (rest.includes('--list')) { known.forEach((n) => log(n)); return 0; }
    const dir = rest[rest.length - 1];
    const names = rest.slice(0, -1);
    if (!dir || names.length === 0) { log(`usage: northstar add ${set} <name…> <srcDir>   (--list shows names)`); return 2; }
    const unknown = names.filter((n) => !known.includes(n));
    if (unknown.length) { log(`unknown component: ${unknown.join(', ')}. Known: ${known.join(', ')}`); return 2; }
    const out = path.join(dir, 'components', set);
    const plan = [
      ...names.map((n) => copyPlan(path.join(VENDOR, set, `${n}.tsx`), path.join(out, `${n}.tsx`), (source) => HEADER + source)),
      ...config.extra.map((f) => copyPlan(path.join(VENDOR, set, f), path.join(out, f))),
    ];
    if (!applyCopyPlan(plan, log, dir)) return 2;
    log(`copied ${names.join(', ')} to ${out}`);
    log(`npm i ${config.deps}     # peer packages these components use`);
    if (config.css) log(`@import "./components/${set}/${set}.css";   /* in your Tailwind 4 stylesheet, after @import "tailwindcss" */`);
    return 0;
  }
  log('usage: northstar add <decor|magicui|cult-ui> …');
  return 2;
}
