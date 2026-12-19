// Explicit backend configuration (LDI-01 website independence, 2026-12-19).
//
// The website's forms post to Supabase Edge Functions in the website's own Supabase project. The endpoints MUST come from
// the deployment's environment; there is no fallback. A production build stops if either endpoint is missing, is not an
// https Supabase function URL, or points at a retired backend (the former Lovable Cloud project).
//
// Preview and local builds may leave the endpoints empty: on any non-canonical origin the forms validate locally and
// never send (src/config/backend.ts, IS_PRODUCTION_SITE).

/** Supabase project refs that must never be used again (the former Lovable Cloud backend). */
export const RETIRED_PROJECT_REFS = ['vblduvifvaxawmutnhbn'];

export const REQUIRED_ENDPOINTS = {
  VITE_BETA_SIGNUP_ENDPOINT: 'submit-beta-signup',
  VITE_CONTACT_SUBMIT_ENDPOINT: 'submit-contact',
};

const FUNCTION_URL = /^https:\/\/([a-z]{20})\.supabase\.co\/functions\/v1\/([a-z0-9-]+)$/;

/** Returns a list of problems (empty when valid). `env` is the build environment. */
export function backendConfigProblems(env) {
  const problems = [];
  const refs = new Set();
  for (const [name, fn] of Object.entries(REQUIRED_ENDPOINTS)) {
    const value = (env[name] ?? '').trim();
    if (!value) { problems.push(`${name} is not set`); continue; }
    const m = FUNCTION_URL.exec(value);
    if (!m) { problems.push(`${name} must be https://<project-ref>.supabase.co/functions/v1/${fn}`); continue; }
    if (m[2] !== fn) problems.push(`${name} must call the ${fn} function, not ${m[2]}`);
    if (RETIRED_PROJECT_REFS.includes(m[1])) problems.push(`${name} points at the retired Lovable Cloud backend ${m[1]}`);
    refs.add(m[1]);
  }
  if (refs.size > 1) problems.push(`the endpoints must use one Supabase project; found ${[...refs].join(', ')}`);
  return problems;
}

/** Production builds (Vercel production, or an explicit REQUIRE_BACKEND_CONFIG=1) must be fully configured. */
export function requiresBackendConfig(env) {
  return env.VERCEL_ENV === 'production' || env.REQUIRE_BACKEND_CONFIG === '1';
}
