# AGENTS.md

## Project Identity

- Product name: `BlackRidge AI`
- Product type: service-backed AI consultancy platform for local businesses
- Frontend stack: `React 18 + Vite + Tailwind CSS`
- Animation/UI libraries: `framer-motion`, `lucide-react`
- Backend/data stack: `Supabase Auth + Postgres`
- Payments stack: `Square` sandbox-first integration

## Current Architecture

- Main UI entry: `src/App.jsx`
- App bootstrap: `src/main.jsx`
- Base styles: `src/styles.css`
- Supabase client: `src/lib/supabase.js`
- Local dev API routes:
  - `api/square/create-checkout.js`
  - `api/square/webhook.js`
  - `api/square/_shared.js`
- Database schema: `supabase/schema.sql`
- Product docs:
  - `README.md`
  - `docs/square-billing-plan.md`
  - `PLAN.md`

## Conventions

- Use `PascalCase` for React component names.
- Use `camelCase` for variables, helpers, and function names.
- Prefer small, outcome-based labels in the UI over technical/internal wording.
- Favor service language:
  - `upgrade`
  - `implementation`
  - `support`
  - `managed tools`
- Avoid generic “AI tool” language when a business outcome phrase is clearer.

## UI/UX Rules

- Keep the design mobile-first.
- Preserve the existing visual direction:
  - sky blue accents
  - white cards
  - dark action panels
  - rounded corners and clean spacing
- New CTAs should move the user toward:
  - signup
  - billing
  - trial
  - booked consultation
- Prefer clear next-step funnels over static output.

## Coding Rules

- Keep manual edits in ASCII unless a file already contains special characters.
- Prefer incremental patches over broad rewrites.
- Do not reintroduce browser `localStorage` as a system of record.
- Treat Supabase as the source of truth for user and workspace data.
- Treat Square as the source of truth for billing state once webhook syncing is complete.

## Current Gaps To Respect

- `src/App.jsx` is still a large single-file app and should be refactored carefully.
- The Square checkout flow exists, but webhook-driven subscription syncing is not yet fully production-ready.
- The app UI currently references a trial flow that should always match the real Square billing behavior.
- Setup fees are not yet fully combined into the Square hosted checkout flow.

## Preferred Feature Workflow

1. Confirm the user-facing business outcome.
2. Check whether the feature should live in:
   - landing page
   - authenticated portal
   - local API route
   - Supabase schema/data
3. Patch the UI and backend flow together when the feature crosses boundaries.
4. Update docs if behavior, billing, or setup steps change.

## “Done” Standard For New Work

A feature is only considered done when:

- the UI path is visible and understandable
- the user has a real next action
- Supabase reads/writes are aligned with the UI
- billing/security wording matches actual behavior
- docs/setup notes are updated if the workflow changed

## Near-Term Refactor Direction

- Split `src/App.jsx` into modular sections:
  - landing page sections
  - auth modal
  - client portal views
  - shared UI primitives/helpers
- Consider migrating to TypeScript after the billing flow stabilizes.
- Add stronger server-side billing verification once the Square webhook is publicly connected.
