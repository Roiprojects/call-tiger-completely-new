-- Call Tiger Real Estate Network — PostgreSQL Schema (callt67)
-- You can run this directly in pgAdmin (https://pgadmin.roiclients.co.in/)
-- or automatically via: npm run db:init (once port 5432 is open)

CREATE TABLE IF NOT EXISTS properties (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'approved', -- 'approved' | 'pending'
  form_type TEXT DEFAULT '',
  primary_group TEXT DEFAULT 'Residential', -- 'Commercial' | 'Residential'
  sub_category TEXT DEFAULT '',
  mandate TEXT DEFAULT 'Direct', -- 'Direct' | 'Indirect'
  title TEXT DEFAULT '',
  area TEXT NOT NULL DEFAULT '',
  sub_area TEXT DEFAULT '',
  project_name TEXT DEFAULT '',
  price_cr NUMERIC(12, 2) DEFAULT 0,
  hot_commercial BOOLEAN DEFAULT FALSE,
  hot_residential BOOLEAN DEFAULT FALSE,
  submitter_name TEXT DEFAULT '',   -- Admin-only private
  submitter_phone TEXT DEFAULT '',  -- Admin-only private (never sent to public API)
  submitter_role TEXT DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_properties_status ON properties (status);
CREATE INDEX IF NOT EXISTS idx_properties_area ON properties (area);
CREATE INDEX IF NOT EXISTS idx_properties_primary_group ON properties (primary_group);

CREATE TABLE IF NOT EXISTS areas (
  name TEXT PRIMARY KEY,
  is_premium BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,
  name TEXT DEFAULT '',
  mobile TEXT DEFAULT '',
  requirement TEXT DEFAULT '',
  property_id TEXT DEFAULT '',
  property_title TEXT DEFAULT '',
  source TEXT DEFAULT 'website',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
