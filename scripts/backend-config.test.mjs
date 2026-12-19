import { test } from 'node:test';
import assert from 'node:assert/strict';
import { backendConfigProblems, requiresBackendConfig } from './backend-config.mjs';

const NEW = 'https://vevpfpedzmvapkrkwgbk.supabase.co/functions/v1';

test('a complete configuration on the website project passes', () => {
  assert.deepEqual(backendConfigProblems({
    VITE_BETA_SIGNUP_ENDPOINT: `${NEW}/submit-beta-signup`,
    VITE_CONTACT_SUBMIT_ENDPOINT: `${NEW}/submit-contact`,
  }), []);
});

test('a missing endpoint is refused (no silent fallback)', () => {
  const p = backendConfigProblems({ VITE_BETA_SIGNUP_ENDPOINT: `${NEW}/submit-beta-signup` });
  assert.deepEqual(p, ['VITE_CONTACT_SUBMIT_ENDPOINT is not set']);
});

test('the retired Lovable Cloud backend is refused', () => {
  const p = backendConfigProblems({
    VITE_BETA_SIGNUP_ENDPOINT: `${NEW}/submit-beta-signup`,
    VITE_CONTACT_SUBMIT_ENDPOINT: 'https://vblduvifvaxawmutnhbn.supabase.co/functions/v1/submit-contact',
  });
  assert.ok(p.some((x) => x.includes('retired Lovable Cloud backend')));
  assert.ok(p.some((x) => x.includes('one Supabase project')));
});

test('wrong function, non-https or non-Supabase URLs are refused', () => {
  assert.ok(backendConfigProblems({ VITE_BETA_SIGNUP_ENDPOINT: `${NEW}/submit-contact`, VITE_CONTACT_SUBMIT_ENDPOINT: `${NEW}/submit-contact` })
    .some((x) => x.includes('must call the submit-beta-signup function')));
  assert.ok(backendConfigProblems({ VITE_BETA_SIGNUP_ENDPOINT: 'http://vevpfpedzmvapkrkwgbk.supabase.co/functions/v1/submit-beta-signup', VITE_CONTACT_SUBMIT_ENDPOINT: `${NEW}/submit-contact` })
    .some((x) => x.startsWith('VITE_BETA_SIGNUP_ENDPOINT must be https://')));
  assert.ok(backendConfigProblems({ VITE_BETA_SIGNUP_ENDPOINT: 'https://example.com/submit-beta-signup', VITE_CONTACT_SUBMIT_ENDPOINT: `${NEW}/submit-contact` })
    .some((x) => x.startsWith('VITE_BETA_SIGNUP_ENDPOINT must be https://')));
});

test('only production builds require the configuration', () => {
  assert.equal(requiresBackendConfig({ VERCEL_ENV: 'production' }), true);
  assert.equal(requiresBackendConfig({ REQUIRE_BACKEND_CONFIG: '1' }), true);
  assert.equal(requiresBackendConfig({ VERCEL_ENV: 'preview' }), false);
  assert.equal(requiresBackendConfig({}), false);
});
