CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE cafes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind text NOT NULL,
  brand text,
  address text,
  neighborhood text,
  city text NOT NULL,
  region text,
  postcode text,
  website text,
  phone text,
  location geography(Point, 4326) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cafes_location_idx ON cafes USING gist (location);
CREATE INDEX cafes_name_trgm_idx ON cafes USING gin (name gin_trgm_ops);

CREATE TABLE cafe_sources (
  source text NOT NULL,
  source_id text NOT NULL,
  cafe_id uuid NOT NULL REFERENCES cafes (id) ON DELETE CASCADE ON UPDATE CASCADE,
  is_primary boolean NOT NULL,
  confidence double precision NOT NULL,
  imported_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (source, source_id)
);
CREATE INDEX cafe_sources_cafe_id_idx ON cafe_sources (cafe_id);
