-- Run this SQL in the Supabase SQL Editor

-- Calls table: stores every recorded conversation and its AI-extracted metadata
CREATE TABLE IF NOT EXISTS calls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER DEFAULT 0,
  audio_url TEXT,
  customer_name TEXT,
  customer_profile TEXT,
  notes_raw TEXT,
  notes_translated TEXT,
  language TEXT,
  category TEXT CHECK (category IN ('Cold', 'Warm', 'Hot')),
  call_good BOOLEAN DEFAULT false,
  reminder_created BOOLEAN DEFAULT false,
  reminder_at TIMESTAMPTZ,
  probability_of_closing INTEGER CHECK (probability_of_closing BETWEEN 0 AND 100),
  timeline_plan TEXT,
  last_contact_at TIMESTAMPTZ DEFAULT now()
);

-- Reminders table: calendar events and follow-up tasks
CREATE TABLE IF NOT EXISTS reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  call_id UUID REFERENCES calls(id) ON DELETE SET NULL,
  type TEXT CHECK (type IN ('follow_up', 'policy_renewal', 'birthday', 'road_tax', 'no_reply')),
  title TEXT NOT NULL,
  due_at TIMESTAMPTZ NOT NULL,
  completed BOOLEAN DEFAULT false
);

-- Storage bucket for call recordings
INSERT INTO storage.buckets (id, name, public)
VALUES ('call-recordings', 'call-recordings', true)
ON CONFLICT (id) DO NOTHING;

-- Public read access for recordings (for a single-user tool; tighten for production)
CREATE POLICY IF NOT EXISTS "Public call recordings"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'call-recordings');

CREATE POLICY IF NOT EXISTS "Public call recordings upload"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'call-recordings');

-- Allow public access to tables for the MVP. Replace with RLS + auth before going live.
ALTER TABLE calls DISABLE ROW LEVEL SECURITY;
ALTER TABLE reminders DISABLE ROW LEVEL SECURITY;
