import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import postcss from 'postcss';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vendor = path.join(root, 'vendor');

function componentFiles(set) {
  return fs.readdirSync(path.join(vendor, set))
    .filter((name) => name.endsWith('.tsx'))
    .sort();
}

test('every vendored React component parses as TSX', () => {
  for (const set of ['magicui', 'cult-ui']) {
    for (const filename of componentFiles(set)) {
      const source = fs.readFileSync(path.join(vendor, set, filename), 'utf8');
      const result = ts.transpileModule(source, {
        fileName: filename,
        reportDiagnostics: true,
        compilerOptions: {
          jsx: ts.JsxEmit.ReactJSX,
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
        },
      });
      const errors = (result.diagnostics ?? [])
        .filter((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error)
        .map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\\n'));
      assert.deepEqual(errors, [], set + '/' + filename);
    }
  }
});

test('vendored component inventories, peer dependencies and licences stay aligned', () => {
  const expectations = {
    magicui: {
      dependencies: ['motion', 'clsx', 'tailwind-merge'],
    },
    'cult-ui': {
      dependencies: ['motion', 'clsx', 'tailwind-merge', 'class-variance-authority', '@radix-ui/react-slot', 'react-use-measure'],
    },
  };
  for (const [set, expectation] of Object.entries(expectations)) {
    const directory = path.join(vendor, set);
    const readme = fs.readFileSync(path.join(directory, 'README.md'), 'utf8').toLowerCase();
    const license = fs.readFileSync(path.join(directory, 'LICENSE'), 'utf8');
    assert.match(license, /MIT License/);
    for (const dependency of expectation.dependencies) assert.ok(readme.includes(dependency.toLowerCase()), set + ' must document ' + dependency);
    const inventory = readme.match(/Components:([^\n]+)/i)?.[1] ?? '';
    const documented = inventory.split(',').map((name) => name.trim().replace(/[.]+$/, '')).filter(Boolean).map((name) => name + '.tsx').sort();
    assert.deepEqual(documented, componentFiles(set), set + ' README component inventory');
  }
});

test('the magicui stylesheet parses and retains its reduced-motion fallback', () => {
  const css = fs.readFileSync(path.join(vendor, 'magicui', 'magicui.css'), 'utf8');
  const rootNode = postcss.parse(css, { from: 'magicui.css' });
  const reducedMotion = [];
  rootNode.walkAtRules('media', (rule) => {
    if (rule.params.includes('prefers-reduced-motion: reduce')) reducedMotion.push(rule);
  });
  assert.equal(reducedMotion.length, 1);
  assert.match(reducedMotion[0].toString(), /animation:\s*none\s*!important/);
});
