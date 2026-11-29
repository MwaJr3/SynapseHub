import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bin = path.join(root, 'bin', 'northstar.mjs');

test('Northstar runs its dependency-free CLI verbs from a clean consumer copy', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'northstar-clean-install-'));
  const install = path.join(temporary, 'northstar');
  const fixture = path.join(temporary, 'consumer-app');
  try {
    fs.cpSync(root, install, {
      recursive: true,
      filter(source) {
        const relative = path.relative(root, source).split(path.sep);
        return !relative.includes('videos') && !relative.includes('test') && !relative.includes('node_modules');
      },
    });
    fs.mkdirSync(path.join(fixture, 'src'), { recursive: true });
    fs.writeFileSync(path.join(fixture, 'index.html'), '<html lang="en"><body><main><h1>Fixture</h1></main></body></html>');
    fs.writeFileSync(path.join(fixture, 'src', 'App.tsx'), '<label htmlFor="email">Email</label><input id="email" type="email" />');

    const patterns = spawnSync(process.execPath, [path.join(install, 'bin/northstar.mjs'), 'patterns'], {
      cwd: install, encoding: 'utf8', timeout: 15_000,
    });
    assert.equal(patterns.status, 0, patterns.stderr);
    assert.match(patterns.stdout, /P01/);
    assert.match(patterns.stdout, /P76/);

    const audit = spawnSync(process.execPath, [path.join(install, 'bin/northstar.mjs'), 'audit', fixture], {
      cwd: install, encoding: 'utf8', timeout: 15_000,
    });
    assert.equal(audit.status, 0, audit.stderr + audit.stdout);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});

test('the compatibility matrix states exactly which Node platforms CI verifies', () => {
  const matrix = fs.readFileSync(path.join(root, 'COMPATIBILITY.md'), 'utf8');
  assert.match(matrix, /Node 20/);
  assert.match(matrix, /Node 22/);
  assert.match(matrix, /Ubuntu/);
  assert.match(matrix, /Windows.*not yet verified|not yet verified.*Windows/i);
  assert.match(matrix, /macOS.*not yet verified|not yet verified.*macOS/i);
});
