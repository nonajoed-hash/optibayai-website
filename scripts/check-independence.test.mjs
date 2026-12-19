import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findViolations } from './check-independence.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function fixture(files) {
  const root = mkdtempSync(path.join(tmpdir(), 'indep-'));
  for (const [f, body] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    writeFileSync(path.join(root, f), body);
  }
  return root;
}

test('this repository has no Lovable dependency', () => {
  assert.deepEqual(findViolations(repo), []);
});

test('detects the lovable-tagger package and Vite plugin', () => {
  const root = fixture({
    'package.json': '{"devDependencies":{"lovable-tagger":"^1.1.11"}}',
    'vite.config.ts': 'import { componentTagger } from "lovable-tagger";',
  });
  const v = findViolations(root);
  assert.ok(v.some((x) => x.startsWith('package.json:1')));
  assert.ok(v.some((x) => x.startsWith('vite.config.ts:1')));
});

test('detects Lovable CORS origins, the retired backend and Lovable project files', () => {
  const root = fixture({
    'supabase/functions/x/index.ts': "\n origin.endsWith('.lovableproject.com')",
    'src/config/backend.ts': "const U = 'https://vblduvifvaxawmutnhbn.supabase.co/functions/v1/submit-contact';",
    '.lovable/plan.md': 'plan',
    'bun.lockb': '',
  });
  const v = findViolations(root);
  assert.ok(v.some((x) => x.startsWith('supabase/functions/x/index.ts:2')));
  assert.ok(v.some((x) => x.includes('retired Lovable Cloud project')));
  assert.ok(v.includes('.lovable: Lovable project file present'));
  assert.ok(v.includes('bun.lockb: Lovable project file present'));
});

test('historical evidence under docs/history is exempt', () => {
  const root = fixture({ 'docs/history/old.md': 'Lovable plan', 'src/a.ts': 'ok' });
  assert.deepEqual(findViolations(root), []);
});
