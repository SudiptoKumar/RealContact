CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  section TEXT NOT NULL,
  country CHAR(2) NOT NULL,
  zip TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  website TEXT NOT NULL DEFAULT '',
  lat DOUBLE PRECISION,
  lon DOUBLE PRECISION,
  distance_km DOUBLE PRECISION,
  source TEXT NOT NULL,
  last_checked TIMESTAMPTZ NOT NULL,
  confidence NUMERIC(4,3) NOT NULL DEFAULT 0.700 CHECK (confidence >= 0 AND confidence <= 1),
  unique_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

--> statement-breakpoint
CREATE INDEX IF NOT EXISTS contacts_country_zip_category_idx
  ON contacts (country, zip, category);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS contacts_country_zip_section_idx
  ON contacts (country, zip, section);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS contacts_last_checked_idx
  ON contacts (last_checked DESC);

--> statement-breakpoint
CREATE TABLE IF NOT EXISTS contact_suppressions (
  unique_key TEXT PRIMARY KEY,
  reason TEXT NOT NULL DEFAULT 'suppressed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

--> statement-breakpoint
CREATE INDEX IF NOT EXISTS contact_suppressions_created_idx
  ON contact_suppressions (created_at DESC);

--> statement-breakpoint
CREATE OR REPLACE FUNCTION contacts_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

--> statement-breakpoint
DROP TRIGGER IF EXISTS contacts_updated_at_trigger ON contacts;
--> statement-breakpoint
CREATE TRIGGER contacts_updated_at_trigger
BEFORE UPDATE ON contacts
FOR EACH ROW EXECUTE FUNCTION contacts_set_updated_at();
