-- Privacy-minimized daily site visit aggregates (MySQL 8.0+ / MariaDB 10.11+)
CREATE TABLE IF NOT EXISTS site_visit_daily (
  visit_date DATE PRIMARY KEY,
  total_visits BIGINT NOT NULL DEFAULT 0,
  unique_visitors BIGINT NOT NULL DEFAULT 0,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;