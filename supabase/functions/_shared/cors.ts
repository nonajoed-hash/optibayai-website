// Strict CORS for the website's public form functions (LDI-01 website independence, 2026-12-19).
// Only the canonical website origins and local development are allowed. There is no wildcard: the former
// site-builder preview-domain suffixes (anyone can create such a subdomain) are removed.
export const ALLOWED_ORIGINS: readonly string[] = [
  'https://optibayai.com',
  'https://www.optibayai.com',
  'http://localhost:5173',
  'http://localhost:8080',
];

export function isOriginAllowed(origin: string | null): boolean {
  return !!origin && ALLOWED_ORIGINS.includes(origin);
}

export function getCorsHeaders(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}
