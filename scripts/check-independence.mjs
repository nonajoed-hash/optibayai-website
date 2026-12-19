#!/usr/bin/env node
// Lovable-independence regression guard (LDI-01, 2026-12-19). Runs before every build (`prebuild`) and in `npm test`.
//
// Fails if any shipped, built or deployed file reintroduces a Lovable dependency:
//   - the lovable-tagger package or any other Lovable package / import / Vite plugin;
//   - a Lovable host (lovable.app, lovable.dev, lovableproject.com, gpt-engineer) in code, config, HTML or public assets;
//   - the retired Lovable Cloud Supabase project (vblduvifvaxawmutnhbn);
//   - Lovable project files (.lovable/, bun lockfiles created by Lovable).
// Historical evidence under docs/history/ and the guard's own files are exempt.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RETIRED_PROJECT_REFS } from './backend-config.mjs';

export const FORBIDDEN = [
  { name: 'Lovable reference', re: /lovable/i },
  { name: 'gpt-engineer (Lovable) reference', re: /gpt-engineer/i },
  ...RETIRED_PROJECT_REFS.map((ref) => ({ name: `retired Lovable Cloud project ${ref}`, re: new RegExp(ref) })),
];

export const FORBIDDEN_PATHS = ['.lovable', 'bun.lock', 'bun.lockb'];

const SCAN_ROOTS = ['package.json', 'package-lock.json', 'vite.config.ts', 'index.html', 'vercel.json', 'components.json',
  'tailwind.config.ts', 'eslint.config.js', 'postcss.config.js', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json',
  'README.md', 'src', 'public', 'supabase', 'scripts'];
// Exempt: history, the guard and backend-config rule themselves, and test files (they must name what they refuse).
// Test files are never bundled into the site or deployed as functions.
const EXEMPT = ['docs/history/', 'scripts/check-independence.mjs', 'scripts/backend-config.mjs'];
const TEST_FILE = /\.test\.(mjs|ts)$/;
const BINARY = /\.(png|jpe?g|gif|webp|ico|svg|woff2?|ttf|eot|mp4|webm|pdf)$/i;

function walk(root, rel, out) {
  const full = path.join(root, rel);
  if (!existsSync(full)) return;
  const st = statSync(full);
  if (st.isDirectory()) {
    if (rel.split('/').includes('node_modules') || rel.split('/').includes('.temp')) return;
    for (const e of readdirSync(full)) walk(root, path.posix.join(rel, e), out);
  } else out.push(rel);
}

/** Returns the violations for a repository root (empty = independent). */
export function findViolations(root) {
  const violations = [];
  for (const p of FORBIDDEN_PATHS) if (existsSync(path.join(root, p))) violations.push(`${p}: Lovable project file present`);
  const files = [];
  for (const r of SCAN_ROOTS) walk(root, r, files);
  for (const f of files) {
    if (EXEMPT.some((e) => f === e || f.startsWith(e)) || TEST_FILE.test(f) || BINARY.test(f)) continue;
    const text = readFileSync(path.join(root, f), 'utf8');
    for (const { name, re } of FORBIDDEN) {
      const lines = text.split('\n');
      const i = lines.findIndex((l) => re.test(l));
      if (i >= 0) violations.push(`${f}:${i + 1}: ${name}`);
    }
  }
  return violations;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const v = findViolations(root);
  if (v.length) {
    console.error(`Lovable independence check FAILED (${v.length}):\n- ${v.join('\n- ')}`);
    process.exit(1);
  }
  console.log('Lovable independence check passed');
}
