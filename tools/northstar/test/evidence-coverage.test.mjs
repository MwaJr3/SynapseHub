import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PATTERNS } from '../patterns.mjs';
import { RULES } from '../rules.mjs';
import { buildEvidenceCoverage, renderEvidenceCoverage } from '../scripts/evidence-coverage.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'assets/videos/manifest.json'), 'utf8'));
const ruleIds = RULES.map((rule) => rule.id);
const assetExists = (filename) => fs.existsSync(path.join(root, 'assets/videos', filename));

test('evidence coverage maps every canonical pattern to one imported binary asset', () => {
  const rows = buildEvidenceCoverage({ patterns: PATTERNS, manifest, ruleIds, assetExists });
  assert.equal(rows.length, 76);
  assert.equal(rows.filter((row) => row.videoAssetPresent).length, 76);
  assert.equal(new Set(rows.map((row) => row.patternId)).size, 76);
  assert.ok(rows.every((row) => row.assetFilename && row.checksumRecorded));
});

test('coverage distinguishes static-rule-backed patterns from manual-only patterns', () => {
  const rows = buildEvidenceCoverage({ patterns: PATTERNS, manifest, ruleIds, assetExists });
  assert.ok(rows.some((row) => row.automatedRuleIds.length > 0));
  assert.ok(rows.some((row) => row.automatedRuleIds.length === 0));
  assert.ok(rows.every((row) => row.manualReviewRequired));
  assert.ok(rows.every((row) => row.humanReviewStatus === 'not-assessed'));
});

test('coverage reports missing assets and unresolved detector references without inflating confidence', () => {
  const rows = buildEvidenceCoverage({
    patterns: [{ id: 'P01', name: 'Example', checks: ['missing-rule'] }],
    manifest: { status: 'imported', assets: [] },
    ruleIds: [],
    assetExists: () => false,
  });
  assert.equal(rows[0].videoAssetPresent, false);
  assert.deepEqual(rows[0].unresolvedRuleIds, ['missing-rule']);
  assert.equal(rows[0].humanReviewStatus, 'not-assessed');
});

test('the evidence report states its limits and is deterministic', () => {
  const rows = buildEvidenceCoverage({ patterns: PATTERNS, manifest, ruleIds, assetExists });
  const report = renderEvidenceCoverage(rows);
  assert.match(report, /Human review status: \\*\\*not assessed\\*\\*/);
  assert.match(report, /does not assess video content/);
  assert.equal(report, renderEvidenceCoverage(rows));
});
