/**
 * Safety and scope tests.
 *
 * The plugin runs inside someone's repository with their credentials in the
 * environment. Three promises have to be mechanically true, not merely written
 * down: it does not commit or deploy, it does not phone home, and it does not read
 * or write secrets.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

const run = (command, env = {}) => {
  const result = spawnSync(process.execPath, [path.join(root, 'hooks', 'guard-writes.mjs')], {
    input: JSON.stringify({ tool_name: 'Bash', tool_input: { command } }),
    encoding: 'utf8',
    env: { ...process.env, NORTHSTAR_ALLOW_GIT: '', ...env },
  });
  if (result.status === 1) process.stderr.write(result.stderr || String(result.error || 'guard exited 1 without stderr'));
  return result;
};

test('the guard blocks commits, pushes and deploys', () => {
  for (const command of [
    'git commit -m "ux fixes"',
    'git push origin main',
    'git reset --hard HEAD~3',
    'npm publish --access public',
    'vercel deploy --prod',
  ]) {
    const result = run(command);
    assert.equal(result.status, 2, `${command} is blocked`);
    assert.match(result.stderr, /authorisation/);
  }
});

test('the guard allows the reads a review needs', () => {
  for (const command of ['git status --porcelain', 'git diff HEAD', 'node tools/northstar/bin/northstar.mjs audit .']) {
    assert.equal(run(command).status, 0, `${command} is allowed`);
  }
});

test('the guard is bypassable on purpose, and says so', () => {
  const result = run('git commit -m intentionally', { NORTHSTAR_ALLOW_GIT: '1' });
  assert.equal(result.status, 0);
  assert.match(result.stderr, /NORTHSTAR_ALLOW_GIT=1/);
});

test('the guard ignores tools it does not police, and malformed input', () => {
  const readCall = spawnSync(process.execPath, [path.join(root, 'hooks', 'guard-writes.mjs')], {
    input: JSON.stringify({ tool_name: 'Read', tool_input: { file_path: 'README.md' } }),
    encoding: 'utf8',
  });
  assert.equal(readCall.status, 0);
  const junk = spawnSync(process.execPath, [path.join(root, 'hooks', 'guard-writes.mjs')], {
    input: 'not json',
    encoding: 'utf8',
  });
  assert.equal(junk.status, 0, 'a broken payload must not block the user');
  const empty = spawnSync(process.execPath, [path.join(root, 'hooks', 'guard-writes.mjs')], {
    input: '',
    encoding: 'utf8',
  });
  assert.equal(empty.status, 0);
});

test('nothing in the plugin makes a network call', () => {
  const offenders = [];
  const walk = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!/\.(mjs|js|json|md|tsx?|css)$/.test(entry.name)) continue;
      const text = fs.readFileSync(full, 'utf8');
      // `fetch(` in prose is fine; importing a network client is not.
      if (/\bfrom\s+['"](node:)?(https?|net|dgram|tls)['"]/.test(text)) offenders.push(full);
      if (/\brequire\(['"](https?|net)['"]\)/.test(text)) offenders.push(full);
      if (/\bhttps?:\/\/[^\s)]+\/api\/[^\s)]*/.test(text) && !/example\.(com|test)/.test(text)) {
        offenders.push(`${full} (hard-coded API URL)`);
      }
    }
  };
  walk(root);
  assert.deepEqual(offenders, [], `no network use: ${offenders.join(', ')}`);
});

test('nothing in the plugin reads credentials or environment secrets', () => {
  const walk = (directory, found = []) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        // The tests themselves set the override in a child process environment.
        if (entry.name === 'test' || entry.name === 'fixtures') continue;
        walk(full, found);
        continue;
      }
      if (!/\.(mjs|js)$/.test(entry.name)) continue;
      const text = fs.readFileSync(full, 'utf8');
      for (const match of text.matchAll(/process\.env\.([A-Z_]+)/g)) found.push(match[1]);
      if (/\.ssh|\.aws|id_rsa|\.netrc|credentials/i.test(text)) found.push(`path-like secret access in ${full}`);
    }
    return found;
  };
  const variables = new Set(walk(root));
  // Both are documented escape hatches, and both are opt-in flags rather than
  // configuration: `NORTHSTAR_ALLOW_GIT=1` lets the guard permit a git command, and
  // `NORTHSTAR_SKIP=1` lets one commit past the pre-commit gate. Neither reads a
  // value the engine could leak, and nothing here reads a token, a key or a path to
  // one. A new variable has to be justified by editing this list.
  assert.deepEqual(
    [...variables].sort(),
    ['NORTHSTAR_ADVISORY', 'NORTHSTAR_ALLOW_GIT', 'NORTHSTAR_SKIP'],
    'the only environment variables read are the documented overrides',
  );
});

test('the engine never writes outside the paths it is asked to write', () => {
  const cli = fs.readFileSync(path.join(root, 'bin', 'northstar.mjs'), 'utf8');
  const writes = [...cli.matchAll(/writeFileSync\(([^,]+),/g)].map((match) => match[1].trim());
  assert.ok(writes.length >= 1);
  for (const target of writes) assert.match(target, /file|options/, `write target ${target} comes from the caller`);
  assert.ok(!/rmSync|unlinkSync|renameSync/.test(cli), 'the CLI never deletes or moves anything');
});

test('the audit command cannot be triggered into editing files', () => {
  const text = fs.readFileSync(path.join(root, 'commands', 'ux-audit.md'), 'utf8');
  assert.match(text, /report only/i);
  const allowed = /allowed-tools:(.*)/.exec(text)?.[1] ?? '';
  assert.ok(!/\bEdit\b|\bWrite\b/.test(allowed), 'audit mode grants no write tool');
});

test('license and changelog exist so a team can adopt this and know its terms', () => {
  const license = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8');
  assert.match(license, /MIT License/);
  assert.match(fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8'), /Unreleased/);
});


test('the guard catches git write commands when repository-selection flags are used', () => {
  for (const command of [
    'git -C repo push origin main',
    'git -C repo commit -m "ship"',
    'git --git-dir=repo/.git push origin main',
    'git -c core.hooksPath=/dev/null push origin main',
    'git --no-pager push origin main',
    'git --no-optional-locks push origin main',
    'git --exec-path=/tmp/git-ext push origin main',
    'git --exec-path push origin main',
    'sudo git -C repo push origin main',
    'env git -C repo push origin main',
  ]) {
    const result = run(command);
    assert.equal(result.status, 2, `${command} is blocked`);
  }
});

test('the guard catches package publishing when npm is scoped to another directory', () => {
  for (const command of [
    'npm --prefix tools/northstar publish',
    'npm --workspace northstar publish',
    'pnpm --dir tools/northstar publish',
    'yarn --cwd tools/northstar publish',
    'bun publish',
    'bun --cwd tools/northstar publish',
    'deno publish',
    'deno --config tools/northstar/deno.json publish',
  ]) {
    const result = run(command);
    assert.equal(result.status, 2, `${command} is blocked`);
  }
});

test('the command parser blocks Git pager aliases and all forced clean variants', () => {
  for (const command of [
    'git -P push origin main',
    'git -p push origin main',
    'git clean -fd',
    'git clean -fdx',
    'git clean --force',
    'git -C "repo with spaces" clean -fdx',
    'echo safe && git -P push origin main',
    'git status\ngit push origin main',
    'sh -c "git clean -fdx"',
    'npm exec -- git push origin main',
  ]) {
    assert.equal(run(command).status, 2, `${command} is blocked`);
  }
});

test('the command parser handles quoted package paths and npm -C shorthand', () => {
  for (const command of [
    'npm -C tools/northstar publish',
    'npm -C "package dir" publish',
    'npm --prefix "package dir" publish',
    'pnpm -C "workspace dir" publish',
    'yarn --cwd "package dir" publish',
    'bun --cwd "package dir" publish',
    'deno --config "deno config.json" publish',
    'deno --allow-net publish',
    'deno --allow-read publish',
    'sudo env GIT_DIR=repo/.git git -C "repo with spaces" push origin main',
  ]) {
    assert.equal(run(command).status, 2, `${command} is blocked`);
  }
});

test('the command parser allows harmless text and known read-only commands', () => {
  for (const command of [
    'echo "git push"',
    'printf "git clean -fdx"',
    'git status --short',
    'git --version',
    'npm test',
  ]) {
    assert.equal(run(command).status, 0, `${command} is allowed`);
  }
});

test('unknown global flags before a protected subcommand fail closed', () => {
  assert.equal(run('git --unknown-global-option push origin main').status, 2);
  assert.equal(run('npm --unknown-prefix-flag package publish').status, 2);
});


test('the command parser fails closed on executable shell expansions', () => {
  for (const command of [
    'echo "$(git push origin main)"',
    'echo "`git push origin main`"',
    'npm "$PACKAGE_COMMAND"',
    'vercel "$DEPLOY_COMMAND"',
    'rm -rf "$TARGET_DIR"',
  ]) {
    assert.equal(run(command).status, 2, `${command} is not statically safe to classify`);
  }
  assert.equal(run("echo '$(git push origin main)'").status, 0);
});

