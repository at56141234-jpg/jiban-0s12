-- ═══════════════════════════════════════════════════════════════
-- UNLOCK ADMIN PORTAL (Run this in your Supabase SQL Editor)
-- ═══════════════════════════════════════════════════════════════
-- Since you are experiencing "Database error saving new user" 
-- due to Supabase Auth rate limits, this script temporarily 
-- disables Row Level Security (RLS) on your tables.
--
-- This allows your Admin Portal to save changes permanently and 
-- live across all devices using the public Anon Key, bypassing 
-- the broken login forms entirely!
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE public.site_settings DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.ceo DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.services DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_addons DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_notes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_entries DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_library DISABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════════════════
-- MEDIA BUCKET SETUP
-- Run this to fix the "bucket not found" error when uploading
-- ═══════════════════════════════════════════════════════════════

-- 1. Create the 'media' bucket and make it public
INSERT INTO storage.buckets (id, name, public) 
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Allow public access to read files
DROP POLICY IF EXISTS "Public Read" ON storage.objects;
CREATE POLICY "Public Read" ON storage.objects FOR SELECT TO public USING (bucket_id = 'media');

-- 3. Allow public access to insert files
DROP POLICY IF EXISTS "Public Uploads" ON storage.objects;
CREATE POLICY "Public Uploads" ON storage.objects FOR INSERT TO public WITH CHECK (bucket_id = 'media');

-- 4. Allow public access to delete files
DROP POLICY IF EXISTS "Public Delete" ON storage.objects;
CREATE POLICY "Public Delete" ON storage.objects FOR DELETE TO public USING (bucket_id = 'media');

-- 5. Allow public access to update files
DROP POLICY IF EXISTS "Public Update" ON storage.objects;
CREATE POLICY "Public Update" ON storage.objects FOR UPDATE TO public USING (bucket_id = 'media');
