# OptiBay AI marketing website

The public website at https://www.optibayai.com (Vite, React, TypeScript, Tailwind CSS, shadcn/ui). It is independent
of its original site builder: it is built and hosted by Vercel (project `optibayai-website`) from this repository, and its two form
functions run in the website's own Supabase project.

## Local development

```sh
npm ci
npm run dev      # http://localhost:8080
npm test         # configuration and independence checks
npm run build    # runs the independence check first (prebuild)
```

On any origin other than https://optibayai.com and https://www.optibayai.com (local, Vercel previews) the forms
validate locally and never send, and a preview banner is shown.

## Deployment configuration (Vercel, Production)

| Variable | Value |
|---|---|
| `VITE_BETA_SIGNUP_ENDPOINT` | `https://<website-project-ref>.supabase.co/functions/v1/submit-beta-signup` |
| `VITE_CONTACT_SUBMIT_ENDPOINT` | `https://<website-project-ref>.supabase.co/functions/v1/submit-contact` |
| `VITE_APP_LOGIN_URL` | optional; defaults to `https://app.optibayai.com/auth` |

There is no fallback backend: a production build (`VERCEL_ENV=production`, or `REQUIRE_BACKEND_CONFIG=1`) stops if
either endpoint is missing, is not a Supabase function URL, uses two different projects, or points at a retired
backend (`scripts/backend-config.mjs`).

## Supabase (website project, `supabase/`)

- `submit-beta-signup`: validates the origin and forwards the application to the OptiBay app's beta sign-up handler
  (`TARGET_BETA_SIGNUP_ENDPOINT` secret). Without that secret it answers 503 and forwards nothing.
- `submit-contact`: validates, rate-limits, stores the message in `contact_submissions` and notifies the support
  mailbox through Resend (`RESEND_API_KEY` secret). Without the key the message is stored and no e-mail is attempted.
- Both allow only the canonical website origins (and localhost for development); `verify_jwt = false`.

## Independence guard

`scripts/check-independence.mjs` runs before every build and in `npm test`. It fails on any dependency on the former
hosting platform: its packages, imports, hosts, project files or retired backend. Historical material is kept in
`docs/history/`.
