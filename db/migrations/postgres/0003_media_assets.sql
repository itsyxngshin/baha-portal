CREATE TABLE IF NOT EXISTS media_assets (
  id VARCHAR(36) PRIMARY KEY,
  folder VARCHAR(60) NOT NULL DEFAULT 'team',
  original_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(64) NOT NULL,
  size_bytes INTEGER NOT NULL,
  data BYTEA NOT NULL,
  uploaded_by_user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_folder_created
  ON media_assets (folder, created_at DESC);