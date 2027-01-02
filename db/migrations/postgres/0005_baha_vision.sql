-- BAHA v2 Vision Edition: CCTV camera registry & smoothed telemetry log
CREATE TABLE IF NOT EXISTS vision_cameras (
  id VARCHAR(64) PRIMARY KEY,
  road_id VARCHAR(64) NOT NULL,
  barangay_psgc VARCHAR(16) NULL,
  label VARCHAR(160) NOT NULL,
  source_type VARCHAR(32) NOT NULL DEFAULT 'cctv_cv',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_seen_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vision_readings (
  id BIGSERIAL PRIMARY KEY,
  camera_id VARCHAR(64) NOT NULL REFERENCES vision_cameras(id) ON DELETE CASCADE,
  road_id VARCHAR(64) NOT NULL,
  source_type VARCHAR(32) NOT NULL DEFAULT 'cctv_cv',
  status VARCHAR(32) NOT NULL
    CHECK (status IN ('ok', 'low_visibility', 'camera_offline', 'inference_error')),
  raw_depth_cm INTEGER NULL,
  smoothed_depth_cm INTEGER NULL,
  wetted_ratio DOUBLE PRECISION NULL,
  confidence DOUBLE PRECISION NOT NULL DEFAULT 0.0,
  brightness_score DOUBLE PRECISION NULL,
  blur_score DOUBLE PRECISION NULL,
  human_scale VARCHAR(64) NOT NULL DEFAULT 'Unverified',
  severity VARCHAR(32) NOT NULL DEFAULT 'unknown',
  snapshot_url TEXT NULL,
  captured_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vision_readings_camera_time
  ON vision_readings (camera_id, captured_at DESC);

CREATE INDEX IF NOT EXISTS idx_vision_readings_road_time
  ON vision_readings (road_id, captured_at DESC);