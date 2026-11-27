-- ═══════════════════════════════════════════════════════════════
-- LIGHTCRAFT MEDIA — Complete Supabase Database Schema
-- Run this in the Supabase SQL Editor to initialize all tables,
-- row-level security (RLS) policies, storage buckets, and seed data.
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID generation extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. SITE SETTINGS
CREATE TABLE IF NOT EXISTS public.site_settings (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  key text UNIQUE NOT NULL,
  value text,
  type text DEFAULT 'text', -- 'text' | 'image_url' | 'json' | 'boolean'
  label text,
  updated_at timestamptz DEFAULT now()
);

-- 2. CEO / FOUNDER
CREATE TABLE IF NOT EXISTS public.ceo (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  title text,
  bio_paragraph_1 text,
  bio_paragraph_2 text,
  bio_paragraph_3 text,
  image_url text,
  video_url text,
  vision_statement text,
  achievements jsonb,
  belief_statements jsonb,
  quotes jsonb,
  social_links jsonb,
  updated_at timestamptz DEFAULT now()
);

-- 3. TEAM MEMBERS
CREATE TABLE IF NOT EXISTS public.team_members (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL,
  bio text,
  image_url text,
  skills jsonb,
  social_links jsonb,
  personal_motto text,
  display_order int DEFAULT 0,
  is_featured boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- 4. SERVICES
CREATE TABLE IF NOT EXISTS public.services (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  tagline text,
  description text,
  long_description text,
  features jsonb,
  process_steps jsonb,
  tools jsonb,
  expected_results text,
  results_list jsonb,
  illustration_url text,
  faq jsonb,
  display_order int DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- 5. PORTFOLIO PROJECTS
CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  client_name text,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  category_tag text,
  challenge text,
  solution text,
  results jsonb,
  images jsonb,
  video_url text,
  thumbnail_url text,
  live_url text,
  client_quote text,
  client_name_for_quote text,
  is_featured boolean DEFAULT false,
  is_published boolean DEFAULT true,
  display_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 6. TESTIMONIALS
CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  client_name text NOT NULL,
  company text,
  role text,
  client_photo text,
  type text NOT NULL, -- 'video' | 'audio' | 'written' | 'screenshot'
  content text,
  media_url text,
  rating int DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  result_metric text,
  result_label text,
  is_featured boolean DEFAULT false,
  is_published boolean DEFAULT true,
  display_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 7. PACKAGES
CREATE TABLE IF NOT EXISTS public.packages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  tagline text,
  price numeric NOT NULL,
  price_period text DEFAULT 'month',
  currency text DEFAULT 'USD',
  features jsonb,
  deliverables jsonb,
  timeline text,
  expected_outcome text,
  is_recommended boolean DEFAULT false,
  is_active boolean DEFAULT true,
  display_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 8. PACKAGE ADD-ONS
CREATE TABLE IF NOT EXISTS public.package_addons (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  price numeric NOT NULL,
  period text DEFAULT 'month',
  is_active boolean DEFAULT true,
  display_order int DEFAULT 0
);

-- 9. ADMIN PROFILES
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name text,
  role text DEFAULT 'admin', -- 'super_admin' | 'admin' | 'viewer'
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

-- 10. LEADS
CREATE TABLE IF NOT EXISTS public.leads (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  package_id uuid REFERENCES public.packages(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  company text,
  email text NOT NULL,
  phone text,
  country text,
  budget_range text,
  timeline text,
  brief text,
  files jsonb,
  selected_addons jsonb,
  status text DEFAULT 'new', -- 'new' | 'contacted' | 'proposal_sent' | 'negotiating' | 'converted' | 'closed_lost'
  urgency text DEFAULT 'warm', -- 'hot' | 'warm' | 'cold'
  assigned_to uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  follow_up_date date,
  source text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 11. LEAD NOTES
CREATE TABLE IF NOT EXISTS public.lead_notes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id uuid REFERENCES public.leads(id) ON DELETE CASCADE,
  note text NOT NULL,
  created_by uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- 12. LEAD STATUS HISTORY
CREATE TABLE IF NOT EXISTS public.lead_status_history (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id uuid REFERENCES public.leads(id) ON DELETE CASCADE,
  old_status text,
  new_status text NOT NULL,
  changed_by uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  changed_at timestamptz DEFAULT now()
);

-- 13. FINANCE ENTRIES
CREATE TABLE IF NOT EXISTS public.finance_entries (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  date date NOT NULL,
  client_name text,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  amount numeric NOT NULL,
  currency text DEFAULT 'USD',
  type text DEFAULT 'income', -- 'income' | 'expense'
  category text,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- 14. MEDIA LIBRARY
CREATE TABLE IF NOT EXISTS public.media_library (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  filename text NOT NULL,
  file_url text NOT NULL,
  file_type text,
  mime_type text,
  file_size bigint,
  folder text DEFAULT 'general',
  alt_text text,
  uploaded_by uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  uploaded_at timestamptz DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- BACKFILL MISSING COLUMNS (safe for existing tables)
-- ═══════════════════════════════════════════════════════════════
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false;
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS display_order int DEFAULT 0;
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS skills jsonb;
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS social_links jsonb;
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS personal_motto text;

ALTER TABLE public.services ADD COLUMN IF NOT EXISTS slug text;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS display_order int DEFAULT 0;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS long_description text;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS features jsonb;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS process_steps jsonb;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS tools jsonb;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS expected_results text;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS results_list jsonb;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS illustration_url text;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS faq jsonb;

ALTER TABLE public.portfolio_projects ADD COLUMN IF NOT EXISTS is_published boolean DEFAULT true;
ALTER TABLE public.portfolio_projects ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false;
ALTER TABLE public.portfolio_projects ADD COLUMN IF NOT EXISTS display_order int DEFAULT 0;

ALTER TABLE public.testimonials ADD COLUMN IF NOT EXISTS is_published boolean DEFAULT true;
ALTER TABLE public.testimonials ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false;
ALTER TABLE public.testimonials ADD COLUMN IF NOT EXISTS display_order int DEFAULT 0;

ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS slug text;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS is_recommended boolean DEFAULT false;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS display_order int DEFAULT 0;

ALTER TABLE public.package_addons ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;
ALTER TABLE public.package_addons ADD COLUMN IF NOT EXISTS display_order int DEFAULT 0;

-- ═══════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ═══════════════════════════════════════════════════════════════

-- Enable RLS on all tables
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ceo ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;

-- ── Drop existing policies first (idempotent re-runs) ──
DROP POLICY IF EXISTS "Public select site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Public select ceo" ON public.ceo;
DROP POLICY IF EXISTS "Public select team_members" ON public.team_members;
DROP POLICY IF EXISTS "Public select services" ON public.services;
DROP POLICY IF EXISTS "Public select portfolio_projects" ON public.portfolio_projects;
DROP POLICY IF EXISTS "Public select testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Public select packages" ON public.packages;
DROP POLICY IF EXISTS "Public select package_addons" ON public.package_addons;
DROP POLICY IF EXISTS "Admin CRUD site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin CRUD ceo" ON public.ceo;
DROP POLICY IF EXISTS "Admin CRUD team_members" ON public.team_members;
DROP POLICY IF EXISTS "Admin CRUD services" ON public.services;
DROP POLICY IF EXISTS "Admin CRUD portfolio_projects" ON public.portfolio_projects;
DROP POLICY IF EXISTS "Admin CRUD testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Admin CRUD packages" ON public.packages;
DROP POLICY IF EXISTS "Admin CRUD package_addons" ON public.package_addons;
DROP POLICY IF EXISTS "Admin CRUD admin_profiles" ON public.admin_profiles;
DROP POLICY IF EXISTS "Public insert leads" ON public.leads;
DROP POLICY IF EXISTS "Admin select leads" ON public.leads;
DROP POLICY IF EXISTS "Admin update leads" ON public.leads;
DROP POLICY IF EXISTS "Admin delete leads" ON public.leads;
DROP POLICY IF EXISTS "Admin CRUD lead_notes" ON public.lead_notes;
DROP POLICY IF EXISTS "Admin CRUD lead_status_history" ON public.lead_status_history;
DROP POLICY IF EXISTS "Admin CRUD finance_entries" ON public.finance_entries;
DROP POLICY IF EXISTS "Admin CRUD media_library" ON public.media_library;

-- ── Public Read (SELECT) Policies ──
CREATE POLICY "Public select site_settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Public select ceo" ON public.ceo FOR SELECT USING (true);
CREATE POLICY "Public select team_members" ON public.team_members FOR SELECT USING (is_active = true);
CREATE POLICY "Public select services" ON public.services FOR SELECT USING (is_active = true);
CREATE POLICY "Public select portfolio_projects" ON public.portfolio_projects FOR SELECT USING (is_published = true);
CREATE POLICY "Public select testimonials" ON public.testimonials FOR SELECT USING (is_published = true);
CREATE POLICY "Public select packages" ON public.packages FOR SELECT USING (is_active = true);
CREATE POLICY "Public select package_addons" ON public.package_addons FOR SELECT USING (is_active = true);

-- ── Authenticated Write (ALL) Policies ──
CREATE POLICY "Admin CRUD site_settings" ON public.site_settings FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin CRUD ceo" ON public.ceo FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin CRUD team_members" ON public.team_members FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin CRUD services" ON public.services FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin CRUD portfolio_projects" ON public.portfolio_projects FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin CRUD testimonials" ON public.testimonials FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin CRUD packages" ON public.packages FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin CRUD package_addons" ON public.package_addons FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin CRUD admin_profiles" ON public.admin_profiles FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- ── Leads (Public Insert, Authenticated Select/Update/Delete) ──
CREATE POLICY "Public insert leads" ON public.leads FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin select leads" ON public.leads FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admin update leads" ON public.leads FOR UPDATE USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin delete leads" ON public.leads FOR DELETE USING (auth.role() = 'authenticated');

-- ── Lead Notes, Status History, Finance, Media (Authenticated Only) ──
CREATE POLICY "Admin CRUD lead_notes" ON public.lead_notes FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin CRUD lead_status_history" ON public.lead_status_history FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin CRUD finance_entries" ON public.finance_entries FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin CRUD media_library" ON public.media_library FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- REALTIME SETUP (safe for re-runs)
-- ═══════════════════════════════════════════════════════════════
DO $$
BEGIN
  ALTER publication supabase_realtime ADD TABLE public.leads;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  ALTER publication supabase_realtime ADD TABLE public.lead_notes;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  ALTER publication supabase_realtime ADD TABLE public.site_settings;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
