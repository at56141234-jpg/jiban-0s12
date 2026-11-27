-- LightCraft Activity Log & Version History Schema Extension

-- 1. Activity Log
CREATE TABLE IF NOT EXISTS public.activity_log (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  action text NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
  table_name text NOT NULL,
  record_id text NOT NULL
);

-- 2. Content Versions (Snapshots)
CREATE TABLE IF NOT EXISTS public.content_versions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  table_name text NOT NULL,
  record_id text NOT NULL,
  version bigint NOT NULL,
  data_snapshot jsonb NOT NULL
);

-- Enable RLS
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_versions ENABLE ROW LEVEL SECURITY;

-- Allow anonymous read/write (assuming same basic RLS as existing tables for now)
CREATE POLICY "Allow all access on activity_log" ON public.activity_log FOR ALL USING (true);
CREATE POLICY "Allow all access on content_versions" ON public.content_versions FOR ALL USING (true);
