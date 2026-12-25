-- BAHA Client Portal + CMS + Audit Log Schema (PostgreSQL)

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only; % is not permitted', TG_OP;
END;
$$ LANGUAGE plpgsql;

-- 1. Team Accounts (Better Auth compatible `users` table + CMS RBAC fields)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(160) NOT NULL,
  name VARCHAR(120) NOT NULL,
  role VARCHAR(24) NOT NULL DEFAULT 'viewer'
    CHECK (role IN ('super_admin', 'editor', 'ops', 'viewer')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  image TEXT,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_users_email_lower ON users (LOWER(email));

-- 2. Better Auth Support Tables
CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  ip_address VARCHAR(64),
  user_agent VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);

CREATE TABLE IF NOT EXISTS accounts (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL,
  provider_id VARCHAR(64) NOT NULL,
  password TEXT,
  access_token TEXT,
  refresh_token TEXT,
  id_token TEXT,
  access_token_expires_at TIMESTAMPTZ,
  refresh_token_expires_at TIMESTAMPTZ,
  scope TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (provider_id, account_id)
);

CREATE INDEX IF NOT EXISTS idx_accounts_user ON accounts (user_id);

CREATE TABLE IF NOT EXISTS verifications (
  id VARCHAR(36) PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verifications_identifier ON verifications (identifier);

-- 3. CMS: Team Member Profiles (decoupled from login via nullable user_id)
CREATE TABLE IF NOT EXISTS team_members (
  id VARCHAR(36) PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  user_id VARCHAR(36) UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(120) NOT NULL,
  role_title VARCHAR(160) NOT NULL,
  affiliation VARCHAR(180) NOT NULL,
  initials VARCHAR(4) NOT NULL,
  photo_url TEXT,
  summary TEXT NOT NULL,
  bio TEXT NOT NULL,
  focus_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ,
  updated_by_user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_team_members_published_order
  ON team_members (is_published, sort_order ASC);

-- 4. Presale & Institutional Inquiries (matches v2.0 tiers & MockInquiry)
CREATE TABLE IF NOT EXISTS inquiries (
  id VARCHAR(36) PRIMARY KEY,
  reference_code VARCHAR(32) NOT NULL UNIQUE,
  sector VARCHAR(16) NOT NULL CHECK (sector IN ('public', 'private')),
  organization_name VARCHAR(160) NOT NULL,
  contact_person VARCHAR(120) NOT NULL,
  designation VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(40),
  package_tier VARCHAR(32) NOT NULL
    CHECK (package_tier IN ('pilot-poc', 'starter-1', 'standard-3', 'citywide-5')),
  estimated_beneficiaries INTEGER NOT NULL DEFAULT 5000
    CHECK (estimated_beneficiaries >= 1 AND estimated_beneficiaries <= 1000000),
  procurement_pathway VARCHAR(120),
  corridor_notes TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'contacted', 'pilot_scheduled', 'proposal_sent', 'won', 'archived')),
  assigned_to_user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
  privacy_consent_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status_created
  ON inquiries (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_sector_created
  ON inquiries (sector, created_at DESC);

-- 5. CMS: News & Announcements
CREATE TABLE IF NOT EXISTS news_posts (
  id VARCHAR(36) PRIMARY KEY,
  slug VARCHAR(160) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  excerpt TEXT NOT NULL,
  body_md TEXT NOT NULL,
  category VARCHAR(32) NOT NULL DEFAULT 'announcement'
    CHECK (category IN ('announcement', 'pilot_update', 'partnership', 'advisory', 'press')),
  cover_image_url TEXT,
  status VARCHAR(16) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  author_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
  updated_by_user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
  seo_title VARCHAR(70),
  seo_description VARCHAR(180),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_news_posts_status_pub
  ON news_posts (status, published_at DESC);

-- 6. CMS: Changelogs & Release Notes
CREATE TABLE IF NOT EXISTS changelogs (
  id VARCHAR(36) PRIMARY KEY,
  version VARCHAR(32) NOT NULL UNIQUE,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  summary TEXT NOT NULL,
  body_md TEXT NOT NULL,
  release_type VARCHAR(24) NOT NULL DEFAULT 'minor'
    CHECK (release_type IN ('major', 'minor', 'patch', 'pilot', 'web', 'mobile', 'hardware')),
  status VARCHAR(16) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  author_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
  updated_by_user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
  released_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_changelogs_status_rel
  ON changelogs (status, released_at DESC);

-- 7. Append-Only Audit Log (no FK on actor_user_id so immutability never blocks user erasure)
CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(36) PRIMARY KEY,
  actor_user_id VARCHAR(36),
  actor_email VARCHAR(160),
  actor_role VARCHAR(24),
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(32) NOT NULL
    CHECK (entity_type IN ('auth', 'user', 'team_member', 'news_post', 'changelog', 'inquiry', 'system')),
  entity_id VARCHAR(64),
  summary VARCHAR(300) NOT NULL,
  before_state JSONB,
  after_state JSONB,
  ip_hash VARCHAR(64),
  user_agent VARCHAR(255),
  request_id VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs (actor_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs (entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs (action, created_at DESC);

-- Triggers: auto-maintain updated_at
DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_sessions_updated_at ON sessions;
CREATE TRIGGER trg_sessions_updated_at BEFORE UPDATE ON sessions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_accounts_updated_at ON accounts;
CREATE TRIGGER trg_accounts_updated_at BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_verifications_updated_at ON verifications;
CREATE TRIGGER trg_verifications_updated_at BEFORE UPDATE ON verifications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_team_members_updated_at ON team_members;
CREATE TRIGGER trg_team_members_updated_at BEFORE UPDATE ON team_members
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_inquiries_updated_at ON inquiries;
CREATE TRIGGER trg_inquiries_updated_at BEFORE UPDATE ON inquiries
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_news_posts_updated_at ON news_posts;
CREATE TRIGGER trg_news_posts_updated_at BEFORE UPDATE ON news_posts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_changelogs_updated_at ON changelogs;
CREATE TRIGGER trg_changelogs_updated_at BEFORE UPDATE ON changelogs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Triggers: enforce append-only audit_logs
DROP TRIGGER IF EXISTS trg_audit_logs_no_update ON audit_logs;
CREATE TRIGGER trg_audit_logs_no_update BEFORE UPDATE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();

DROP TRIGGER IF EXISTS trg_audit_logs_no_delete ON audit_logs;
CREATE TRIGGER trg_audit_logs_no_delete BEFORE DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();