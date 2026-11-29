import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('Northstar is versioned as a private internal tool', () => {
  assert.equal(pkg.private, true);
  assert.match(pkg.version, /^\\d+\\.\\d+\\.\\d+(?:-[0-9A-Za-z.-]+)?$/);
  assert.equal(pkg.license, 'MIT');
});

test('the Node runtime contract and executable entry point are valid', () => {
  assert.equal(pkg.type, 'module');
  assert.match(pkg.engines?.node ?? '', />=20/);
  assert.ok(pkg.bin?.northstar);
  assert.ok(fs.existsSync(path.join(root, pkg.bin.northstar)));
});

test('release notes, license and rollback instructions are present', () => {
  assert.match(fs.readFileSync(path.join(root, 'LICENSE'), 'utf8'), /^MIT License/);
  assert.match(fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8'), /## \\[Unreleased\\]/);
  const release = fs.readFileSync(path.join(root, 'RELEASE.md'), 'utf8');
  assert.match(release, /npm audit/);
  assert.match(release, /rollback/i);
  assert.match(release, /northstar-v/);
});

test('the standalone Northstar package introduces no runtime dependencies or lockfile', () => {
  assert.deepEqual(pkg.dependencies ?? {}, {});
  assert.equal(fs.existsSync(path.join(root, 'package-lock.json')), false);
  assert.equal(fs.existsSync(path.join(root, 'pnpm-lock.yaml')), false);
  assert.equal(fs.existsSync(path.join(root, 'yarn.lock')), false);
});
