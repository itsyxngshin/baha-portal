-- Privacy-minimized daily site visit aggregates (Philippine Standard Time dates)
CREATE TABLE IF NOT EXISTS site_visit_daily (
  visit_date DATE PRIMARY KEY,
  total_visits BIGINT NOT NULL DEFAULT 0,
  unique_visitors BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);