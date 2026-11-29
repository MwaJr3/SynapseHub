import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  validateCatalogue,
  renderCatalogueModule,
  renderEngineBaseModule,
} from '../scripts/generate-pattern-catalogue.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogue = JSON.parse(fs.readFileSync(path.join(root, 'catalogue.json'), 'utf8'));

test('the canonical catalogue has 76 patterns and 16 extensions with stable identities', () => {
  assert.deepEqual(validateCatalogue(catalogue.records), []);
  assert.equal(catalogue.records.filter((record) => /^P\\d{2}$/.test(record.id)).length, 76);
  assert.equal(catalogue.records.filter((record) => /^X\\d{2}$/.test(record.id)).length, 16);
  assert.equal(new Set(catalogue.records.map((record) => record.id)).size, 92);
  assert.equal(new Set(catalogue.records.filter((record) => record.legacyId).map((record) => record.legacyId)).size, 76);
});

test('every canonical engine pattern has a matching engine id and number', () => {
  for (const record of catalogue.records.filter((entry) => entry.engine)) {
    assert.equal(record.engine.id, 'P' + Number(record.id.slice(1)));
    assert.equal(record.engine.number, Number(record.id.slice(1)));
    assert.ok(record.engine.slug);
    assert.ok(record.engine.ruleIds.length > 0);
  }
  assert.equal(catalogue.records.filter((entry) => entry.engine).length, 76);
});

test('generated CLI and TypeScript catalogues are deterministic projections of the source', () => {
  assert.equal(
    fs.readFileSync(path.join(root, 'catalogue.generated.mjs'), 'utf8'),
    renderCatalogueModule(catalogue.records),
  );
  assert.equal(
    fs.readFileSync(path.join(root, 'engine', 'basePatterns.ts'), 'utf8'),
    renderEngineBaseModule(catalogue.records),
  );
});

test('catalogue validation rejects duplicate IDs and mismatched engine identities', () => {
  const duplicate = structuredClone(catalogue.records);
  duplicate[1].id = duplicate[0].id;
  assert.ok(validateCatalogue(duplicate).some((error) => error.includes('duplicate pattern id')));

  const mismatch = structuredClone(catalogue.records);
  mismatch[0].engine.id = 'P99';
  assert.ok(validateCatalogue(mismatch).some((error) => error.includes('engine id')));
});
