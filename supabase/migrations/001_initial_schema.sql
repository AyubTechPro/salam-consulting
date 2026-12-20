-- =============================================================================
-- SALAM CONSULTING — Canonical Fail-Closed Schema & RLS Migration (001)
-- =============================================================================
-- Safe to run on both a fresh Supabase project and an existing database.
-- Paste and execute this entire script in the Supabase SQL Editor.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. CRM Table: public.leads
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'contacted', 'meeting', 'contract', 'mou', 'enrolled', 'rejected')),
    user_agent TEXT,
    ip_address TEXT,
    referrer TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    device_type TEXT,
    browser TEXT,
    os TEXT,
    country TEXT,
    city TEXT,
    notes JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Ensure legacy deployments have every column expected by API routes and CRM UI
ALTER TABLE public.leads
    ADD COLUMN IF NOT EXISTS subject TEXT,
    ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'new',
    ADD COLUMN IF NOT EXISTS user_agent TEXT,
    ADD COLUMN IF NOT EXISTS ip_address TEXT,
    ADD COLUMN IF NOT EXISTS referrer TEXT,
    ADD COLUMN IF NOT EXISTS utm_source TEXT,
    ADD COLUMN IF NOT EXISTS utm_medium TEXT,
    ADD COLUMN IF NOT EXISTS utm_campaign TEXT,
    ADD COLUMN IF NOT EXISTS device_type TEXT,
    ADD COLUMN IF NOT EXISTS browser TEXT,
    ADD COLUMN IF NOT EXISTS os TEXT,
    ADD COLUMN IF NOT EXISTS country TEXT,
    ADD COLUMN IF NOT EXISTS city TEXT,
    ADD COLUMN IF NOT EXISTS notes JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now());

-- -----------------------------------------------------------------------------
-- 2. CMS Table: public.destinations
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.destinations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now())
);

-- -----------------------------------------------------------------------------
-- 3. CMS Table: public.partners
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.partners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    logo_url TEXT,
    website_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now())
);

-- -----------------------------------------------------------------------------
-- 4. Indexes & updated_at Trigger
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads (status);
CREATE INDEX IF NOT EXISTS idx_destinations_created_at ON public.destinations (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_partners_created_at ON public.partners (created_at DESC);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_leads_updated_at ON public.leads;
CREATE TRIGGER trg_leads_updated_at
    BEFORE UPDATE ON public.leads
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_destinations_updated_at ON public.destinations;
CREATE TRIGGER trg_destinations_updated_at
    BEFORE UPDATE ON public.destinations
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_partners_updated_at ON public.partners;
CREATE TRIGGER trg_partners_updated_at
    BEFORE UPDATE ON public.partners
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Enable Row Level Security (Fail-Closed)
-- -----------------------------------------------------------------------------
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;

-- Lock down table privileges explicitly
REVOKE ALL ON TABLE public.leads FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.leads TO service_role;

REVOKE ALL ON TABLE public.destinations FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.destinations TO anon, authenticated;
GRANT ALL ON TABLE public.destinations TO service_role;

REVOKE ALL ON TABLE public.partners FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.partners TO anon, authenticated;
GRANT ALL ON TABLE public.partners TO service_role;

-- -----------------------------------------------------------------------------
-- 6. Remove Legacy Insecure Policies (if migrating from older schema scripts)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Allow public read destinations" ON public.destinations;
DROP POLICY IF EXISTS "Allow public read access on destinations" ON public.destinations;
DROP POLICY IF EXISTS "Allow anon all destinations" ON public.destinations;
DROP POLICY IF EXISTS "Allow all access for service role on destinations" ON public.destinations;
DROP POLICY IF EXISTS "destinations_public_select" ON public.destinations;
DROP POLICY IF EXISTS "destinations_service_role_all" ON public.destinations;

DROP POLICY IF EXISTS "Allow public read partners" ON public.partners;
DROP POLICY IF EXISTS "Allow public read access on partners" ON public.partners;
DROP POLICY IF EXISTS "Allow anon all partners" ON public.partners;
DROP POLICY IF EXISTS "Allow all access for service role on partners" ON public.partners;
DROP POLICY IF EXISTS "partners_public_select" ON public.partners;
DROP POLICY IF EXISTS "partners_service_role_all" ON public.partners;

DROP POLICY IF EXISTS "leads_service_role_all" ON public.leads;

-- Defensively lock down legacy lead_notes / lead_tasks tables if present
DO $$
BEGIN
    IF to_regclass('public.lead_notes') IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public.lead_notes ENABLE ROW LEVEL SECURITY';
        EXECUTE 'REVOKE ALL ON TABLE public.lead_notes FROM PUBLIC, anon, authenticated';
        EXECUTE 'DROP POLICY IF EXISTS "Allow anon all lead_notes" ON public.lead_notes';
        EXECUTE 'DROP POLICY IF EXISTS "lead_notes_service_role_all" ON public.lead_notes';
        EXECUTE 'CREATE POLICY "lead_notes_service_role_all" ON public.lead_notes FOR ALL TO service_role USING (true) WITH CHECK (true)';
    END IF;

    IF to_regclass('public.lead_tasks') IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public.lead_tasks ENABLE ROW LEVEL SECURITY';
        EXECUTE 'REVOKE ALL ON TABLE public.lead_tasks FROM PUBLIC, anon, authenticated';
        EXECUTE 'DROP POLICY IF EXISTS "Allow anon all lead_tasks" ON public.lead_tasks';
        EXECUTE 'DROP POLICY IF EXISTS "lead_tasks_service_role_all" ON public.lead_tasks';
        EXECUTE 'CREATE POLICY "lead_tasks_service_role_all" ON public.lead_tasks FOR ALL TO service_role USING (true) WITH CHECK (true)';
    END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 7. Canonical Fail-Closed RLS Policies (Every policy declares explicit TO role)
-- -----------------------------------------------------------------------------

-- CRM: leads — strictly service_role only (zero anon/authenticated access)
CREATE POLICY "leads_service_role_all"
    ON public.leads
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- CMS: destinations — public read-only, service_role writes
CREATE POLICY "destinations_public_select"
    ON public.destinations
    FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "destinations_service_role_all"
    ON public.destinations
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- CMS: partners — public read-only, service_role writes
CREATE POLICY "partners_public_select"
    ON public.partners
    FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "partners_service_role_all"
    ON public.partners
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);
