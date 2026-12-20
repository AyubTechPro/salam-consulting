# Supabase Database Setup & RLS Hardening

## Canonical Migration

The single source of truth for the Salam Consulting database schema and fail-closed Row Level Security (RLS) policies is:

- [`migrations/001_initial_schema.sql`](./migrations/001_initial_schema.sql)

> Do **not** run the legacy `database_schema.sql` or `database_update.sql` files at the repo root — they have been superseded.

## How to Apply in Supabase Dashboard

1. Open your Supabase project dashboard and navigate to **SQL Editor** → **New query**.
2. Copy the entire contents of `supabase/migrations/001_initial_schema.sql`.
3. Paste into the SQL Editor and click **Run**.
4. Verify in **Authentication → Policies** (or **Database → Tables**):
   - `public.leads`: RLS **Enabled**, **only** `leads_service_role_all` (`TO service_role`), zero `anon`/`authenticated` policies.
   - `public.destinations`: RLS **Enabled**, `destinations_public_select` (`TO anon, authenticated`) and `destinations_service_role_all` (`TO service_role`).
   - `public.partners`: RLS **Enabled**, `partners_public_select` (`TO anon, authenticated`) and `partners_service_role_all` (`TO service_role`).

## Environment Variables Required

Ensure your `.env.local` (local) and Vercel Project Settings (production) set:

- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL (`https://<ref>.supabase.co`)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — public anon key (used only for read-only public CMS queries)
- `SUPABASE_SERVICE_ROLE_KEY` — server-only secret key (used exclusively by server routes & admin CRM/CMS; **never** expose to the browser)
