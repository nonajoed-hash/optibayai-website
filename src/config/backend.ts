/**
 * Backend Wiring Configuration
 *
 * The form endpoints are explicit deployment configuration (VITE_BETA_SIGNUP_ENDPOINT, VITE_CONTACT_SUBMIT_ENDPOINT),
 * with no fallback backend. A production build stops if either is missing or points at the retired legacy
 * project (scripts/backend-config.mjs, enforced in vite.config.ts). Preview and local builds may leave them empty: the
 * forms never send from a non-canonical origin.
 */

// The canonical app sign-in route (the OptiBay app, not a backend); an environment value may override it.
const DEFAULT_APP_LOGIN_URL = 'https://app.optibayai.com/auth';

const BETA_SIGNUP_ENDPOINT: string = import.meta.env.VITE_BETA_SIGNUP_ENDPOINT || '';
const CONTACT_SUBMIT_ENDPOINT: string = import.meta.env.VITE_CONTACT_SUBMIT_ENDPOINT || '';
const APP_LOGIN_URL: string = import.meta.env.VITE_APP_LOGIN_URL || DEFAULT_APP_LOGIN_URL;

// Fail closed on every preview, local or non-canonical origin.
const IS_PRODUCTION_SITE = typeof window !== "undefined" &&
  ["https://optibayai.com", "https://www.optibayai.com"].includes(window.location.origin);

export const BACKEND_CONFIG = {
  IS_PRODUCTION_SITE,
  // Edge function endpoint - the website project's proxy to the main App's beta-signup handler
  BETA_SIGNUP_ENDPOINT,
  // Edge function endpoint for contact form submissions
  CONTACT_SUBMIT_ENDPOINT,
  // Canonical app auth route for approved beta users (gating happens app-side)
  APP_LOGIN_URL,
  // Production domains (static - used for CORS reference only)
  PRODUCTION_DOMAINS: [
    'https://optibayai.com',
    'https://www.optibayai.com',
  ],
} as const;
