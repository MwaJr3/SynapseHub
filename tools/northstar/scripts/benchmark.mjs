import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bin = path.join(root, 'bin', 'northstar.mjs');
const fileCount = 512;
const budgetMs = 20_000;
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'northstar-benchmark-'));
const fixture = path.join(temporary, 'large-repository');

try {
  for (let project = 0; project < 32; project += 1) {
    const sourceDir = path.join(fixture, 'projects', 'project-' + String(project + 1).padStart(2, '0'), 'src');
    fs.mkdirSync(sourceDir, { recursive: true });
    for (let file = 0; file < fileCount / 32; file += 1) {
      const index = project * (fileCount / 32) + file + 1;
      const html = [
        '<html lang="en"><body><main>',
        '<h1>Project ' + index + '</h1>',
        '<label for="email-' + index + '">Email</label>',
        '<input id="email-' + index + '" type="email" autocomplete="email">',
        '</main></body></html>',
      ].join('\n');
      fs.writeFileSync(path.join(sourceDir, 'page-' + String(index).padStart(3, '0') + '.html'), html);
    }
  }

  const started = process.hrtime.bigint();
  const result = spawnSync(process.execPath, [bin, 'audit', fixture], {
    cwd: root,
    encoding: 'utf8',
    timeout: budgetMs,
    maxBuffer: 4 * 1024 * 1024,
  });
  const durationMs = Number(process.hrtime.bigint() - started) / 1e6;
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error('Northstar benchmark audit failed (' + result.status + '): ' + (result.stderr || result.stdout).slice(-3000));
  }
  if (durationMs > budgetMs) throw new Error('Northstar audit exceeded ' + budgetMs + 'ms budget (' + Math.round(durationMs) + 'ms)');
  process.stdout.write(JSON.stringify({
    benchmark: 'northstar-audit-512-html-files',
    files: fileCount,
    projects: 32,
    durationMs: Math.round(durationMs),
    budgetMs,
    node: process.version,
    platform: process.platform,
  }, null, 2) + '\n');
} finally {
  fs.rmSync(temporary, { recursive: true, force: true });
}
