-- ═══════════════════════════════════════════════════════════════
-- LIGHTCRAFT MEDIA — Hard Reset Script
-- WARNING: This will drop your existing tables to resolve schema conflicts!
-- ═══════════════════════════════════════════════════════════════

DROP TABLE IF EXISTS public.lead_notes CASCADE;
DROP TABLE IF EXISTS public.lead_status_history CASCADE;
DROP TABLE IF EXISTS public.leads CASCADE;
DROP TABLE IF EXISTS public.finance_entries CASCADE;
DROP TABLE IF EXISTS public.portfolio_projects CASCADE;
DROP TABLE IF EXISTS public.services CASCADE;
DROP TABLE IF EXISTS public.packages CASCADE;
DROP TABLE IF EXISTS public.package_addons CASCADE;
DROP TABLE IF EXISTS public.team_members CASCADE;
DROP TABLE IF EXISTS public.testimonials CASCADE;
DROP TABLE IF EXISTS public.ceo CASCADE;
DROP TABLE IF EXISTS public.site_settings CASCADE;
DROP TABLE IF EXISTS public.media_library CASCADE;
