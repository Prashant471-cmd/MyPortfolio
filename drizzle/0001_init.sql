-- ============================================================================
-- 0001_init.sql — Initial Portfolio CMS & Admin Panel Schema (PostgreSQL 15+)
-- Paired rollback: drizzle/rollbacks/0001_init_down.sql
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Users (RBAC: owner | editor, mandatory TOTP 2FA)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('owner', 'editor')) DEFAULT 'editor',
  two_factor_enabled boolean NOT NULL DEFAULT false,
  must_enroll_2fa boolean NOT NULL DEFAULT true,
  failed_login_count integer NOT NULL DEFAULT 0,
  locked_until timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Sessions (opaque random token stored SHA-256 hashed; supports "log out everywhere")
CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  two_factor_verified boolean NOT NULL DEFAULT false,
  csrf_token text NOT NULL,
  ip_hash text NOT NULL DEFAULT '',
  user_agent text NOT NULL DEFAULT '',
  last_active_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions(expires_at);

-- 3. Two-factor secrets (AES-256-GCM encrypted TOTP seed + hashed backup codes)
CREATE TABLE IF NOT EXISTS two_factor (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  secret_encrypted text NOT NULL,
  backup_codes_hashed jsonb NOT NULL DEFAULT '[]'::jsonb,
  verified_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Single-use hashed password reset tokens (15 min TTL)
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS password_reset_user_idx ON password_reset_tokens(user_id);

-- 5. Append-only audit log
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid NULL REFERENCES users(id) ON DELETE SET NULL,
  actor_email text NOT NULL DEFAULT '',
  action text NOT NULL,
  entity_type text NOT NULL DEFAULT '',
  entity_id text NOT NULL DEFAULT '',
  summary text NOT NULL,
  diff_json jsonb NULL,
  ip_hash text NOT NULL DEFAULT '',
  user_agent text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_logs_created_at_idx ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS audit_logs_action_idx ON audit_logs(action);

-- 6. DB-backed rate limits (safe across serverless cold starts)
CREATE TABLE IF NOT EXISTS rate_limits (
  key text PRIMARY KEY,
  count integer NOT NULL DEFAULT 0,
  window_ends_at timestamptz NOT NULL
);

-- 7. Media library (alt text required; storage keys are UUIDs)
CREATE TABLE IF NOT EXISTS media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  storage_key_base text NOT NULL UNIQUE,
  filename text NOT NULL,
  mime_type text NOT NULL,
  bytes integer NOT NULL CHECK (bytes >= 0),
  width integer NOT NULL DEFAULT 0,
  height integer NOT NULL DEFAULT 0,
  public_url text NOT NULL,
  variants_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  alt_text text NOT NULL CHECK (char_length(trim(alt_text)) > 0),
  tags_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  uploaded_by uuid NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Media usage reference tracker (prevents deleting images still referenced)
CREATE TABLE IF NOT EXISTS media_usages (
  media_id uuid NOT NULL REFERENCES media_assets(id) ON DELETE RESTRICT,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  field_path text NOT NULL,
  PRIMARY KEY (media_id, entity_type, entity_id, field_path)
);

-- 9. Site settings singleton (id = 1)
CREATE TABLE IF NOT EXISTS site_settings (
  id integer PRIMARY KEY CHECK (id = 1),
  site_name text NOT NULL,
  monogram text NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  role_title text NOT NULL,
  value_prop text NOT NULL,
  location text NOT NULL,
  email text NOT NULL,
  availability_label text NOT NULL,
  availability_enabled boolean NOT NULL DEFAULT true,
  favicon_url text NOT NULL DEFAULT '/favicon.svg',
  default_og_image_url text NOT NULL DEFAULT '/og-image.png',
  canonical_url text NOT NULL DEFAULT 'https://prashantdeuja.com.np/',
  language text NOT NULL DEFAULT 'en',
  analytics_id text NOT NULL DEFAULT '',
  robots_txt text NOT NULL DEFAULT E'User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n',
  copyright_text text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 10. Theme tokens singleton (id = 1) — single source of truth for public CSS
CREATE TABLE IF NOT EXISTS theme_tokens (
  id integer PRIMARY KEY CHECK (id = 1),
  colors_json jsonb NOT NULL,
  fonts_json jsonb NOT NULL,
  type_scale_json jsonb NOT NULL,
  spacing_json jsonb NOT NULL,
  radii_json jsonb NOT NULL,
  shadows_json jsonb NOT NULL,
  container_max text NOT NULL DEFAULT '1280px',
  custom_css_raw text NOT NULL DEFAULT '',
  custom_css_sanitized text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 11. Navigation items (header & footer)
CREATE TABLE IF NOT EXISTS navigation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location text NOT NULL CHECK (location IN ('header', 'footer')),
  label text NOT NULL,
  href text NOT NULL,
  icon_name text NOT NULL DEFAULT '',
  is_cta boolean NOT NULL DEFAULT false,
  show_count_from text NULL CHECK (show_count_from IN ('work', 'process')),
  open_new_tab boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS navigation_order_idx ON navigation_items(location, sort_order);

-- 12. Social links
CREATE TABLE IF NOT EXISTS social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  href text NOT NULL,
  icon_name text NOT NULL,
  placement text NOT NULL CHECK (placement IN ('hero', 'footer', 'both')) DEFAULT 'both',
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS social_links_order_idx ON social_links(sort_order);

-- 13. Pages (page builder blocks: draft vs published snapshots)
CREATE TABLE IF NOT EXISTS pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  status text NOT NULL CHECK (status IN ('draft', 'scheduled', 'published')) DEFAULT 'draft',
  published_at timestamptz NULL,
  scheduled_for timestamptz NULL,
  draft_blocks_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  published_blocks_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  seo_title text NOT NULL DEFAULT '',
  seo_description text NOT NULL DEFAULT '',
  seo_og_image_url text NOT NULL DEFAULT '',
  seo_canonical text NOT NULL DEFAULT '',
  seo_noindex boolean NOT NULL DEFAULT false,
  is_home boolean NOT NULL DEFAULT false,
  updated_by uuid NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 14. Case studies (flexible block editor: draft vs published snapshots)
CREATE TABLE IF NOT EXISTS case_studies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  year text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT '',
  timeline text NOT NULL DEFAULT '',
  tools_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  card_layout text NOT NULL CHECK (card_layout IN ('desktop', 'dual-web', 'dual-phone')) DEFAULT 'desktop',
  card_images_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  overview text NOT NULL DEFAULT '',
  outcome_summary text NOT NULL DEFAULT '',
  outcome_is_placeholder boolean NOT NULL DEFAULT false,
  live_url text NULL,
  repo_url text NULL,
  figma_url text NULL,
  status text NOT NULL CHECK (status IN ('draft', 'scheduled', 'published')) DEFAULT 'draft',
  published_at timestamptz NULL,
  scheduled_for timestamptz NULL,
  sort_order integer NOT NULL DEFAULT 0,
  featured boolean NOT NULL DEFAULT true,
  draft_blocks_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  published_blocks_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  seo_title text NOT NULL DEFAULT '',
  seo_description text NOT NULL DEFAULT '',
  seo_og_image_url text NOT NULL DEFAULT '',
  seo_canonical text NOT NULL DEFAULT '',
  updated_by uuid NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS case_studies_order_idx ON case_studies(sort_order);
CREATE INDEX IF NOT EXISTS case_studies_status_idx ON case_studies(status);

-- 15. Version history snapshots (one-click restore)
CREATE TABLE IF NOT EXISTS revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN ('page', 'case_study', 'theme', 'settings')),
  entity_id text NOT NULL,
  version_number integer NOT NULL,
  snapshot_json jsonb NOT NULL,
  change_note text NOT NULL DEFAULT '',
  created_by uuid NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS revisions_entity_idx ON revisions(entity_type, entity_id, version_number DESC);

-- 16. Redirects
CREATE TABLE IF NOT EXISTS redirects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_path text NOT NULL UNIQUE,
  to_path text NOT NULL,
  status_code integer NOT NULL CHECK (status_code IN (301, 302)) DEFAULT 301,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 17. Contact form inbox (private — owner only)
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL DEFAULT '',
  body text NOT NULL,
  status text NOT NULL CHECK (status IN ('unread', 'read', 'archived')) DEFAULT 'unread',
  spam_score integer NOT NULL DEFAULT 0,
  ip_hash text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS contact_messages_created_idx ON contact_messages(created_at DESC);
