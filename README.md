# BlackRidge AI

Project guidance files:

- [AGENTS.md](./AGENTS.md)
- [PLAN.md](./PLAN.md)

Phase 1 converts the prototype into a real Supabase-backed app:

- Supabase Auth for sign up, login, and session persistence
- Postgres tables for `users`, `businesses`, `leads`, `bookings`, `employees`, `kpis`, `messages`, and `documents`
- Billing tables for `plans`, `subscriptions`, and `payments`
- Row-level security so each business only sees its own records
- No browser `localStorage` as the system of record

## Setup

1. Create a Supabase project.
2. In Supabase SQL Editor, run [supabase/schema.sql](./supabase/schema.sql).
3. Copy `.env.example` to `.env`.
4. Fill in:

```bash
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
APP_URL=http://localhost:5174
SQUARE_ENVIRONMENT=sandbox
SQUARE_APPLICATION_ID=...
SQUARE_ACCESS_TOKEN=...
SQUARE_LOCATION_ID=...
SQUARE_WEBHOOK_SIGNATURE_KEY=...
```

5. Install dependencies:

```bash
npm install
```

6. Start the app:

```bash
npm run dev
```

## Notes

- The `public.users` table is an app profile table and is separate from `auth.users`.
- Signup writes to Supabase Auth, and the database trigger creates the matching business + app user row automatically.
- The schema seeds four Square-friendly plans: `starter`, `pro`, `automation`, and `consultant-retainer`.
- If email confirmation is enabled in Supabase, users may need to confirm before the first full login session is available.
- Local Square routes are available in dev at:
  - `/api/square/create-checkout`
  - `/api/square/webhook`
- For Square subscription checkout, each `public.plans` row needs a `square_variation_id`.
- The current checkout flow sends the recurring subscription to Square and leaves setup fees as a separate invoice/manual collection step.
