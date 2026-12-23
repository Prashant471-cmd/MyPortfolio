-- ============================================================================
-- drizzle/d1/0001_init.sql — Portfolio CMS & Admin Panel Schema (Cloudflare D1 / SQLite)
-- Paired rollback: drizzle/d1/rollbacks/0001_init_down.sql
-- ============================================================================

-- 1. Users (RBAC: owner | editor, mandatory TOTP 2FA)
CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY NOT NULL,
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'editor' CHECK (role IN ('owner', 'editor')),
  two_factor_enabled integer NOT NULL DEFAULT 0,
  must_enroll_2fa integer NOT NULL DEFAULT 1,
  failed_login_count integer NOT NULL DEFAULT 0,
  locked_until integer NULL,
  created_at integer NOT NULL,
  updated_at integer NOT NULL
);

-- 2. Sessions (opaque random token stored SHA-256 hashed; supports "log out everywhere")
CREATE TABLE IF NOT EXISTS sessions (
  id text PRIMARY KEY NOT NULL,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  two_factor_verified integer NOT NULL DEFAULT 0,
  csrf_token text NOT NULL,
  ip_hash text NOT NULL DEFAULT '',
  user_agent text NOT NULL DEFAULT '',
  last_active_at integer NOT NULL,
  expires_at integer NOT NULL,
  revoked_at integer NULL,
  created_at integer NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions(expires_at);

-- 3. Two-factor secrets (AES-256-GCM encrypted TOTP seed + hashed backup codes)
CREATE TABLE IF NOT EXISTS two_factor (
  id text PRIMARY KEY NOT NULL,
  user_id text NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  secret_encrypted text NOT NULL,
  backup_codes_hashed text NOT NULL DEFAULT '[]',
  verified_at integer NULL,
  created_at integer NOT NULL,
  updated_at integer NOT NULL
);

-- 4. Single-use hashed password reset tokens (15 min TTL)
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id text PRIMARY KEY NOT NULL,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at integer NOT NULL,
  used_at integer NULL,
  created_at integer NOT NULL
);
CREATE INDEX IF NOT EXISTS password_reset_user_idx ON password_reset_tokens(user_id);

-- 5. Append-only audit log
CREATE TABLE IF NOT EXISTS audit_logs (
  id text PRIMARY KEY NOT NULL,
  actor_user_id text NULL REFERENCES users(id) ON DELETE SET NULL,
  actor_email text NOT NULL DEFAULT '',
  action text NOT NULL,
  entity_type text NOT NULL DEFAULT '',
  entity_id text NOT NULL DEFAULT '',
  summary text NOT NULL,
  diff_json text NULL,
  ip_hash text NOT NULL DEFAULT '',
  user_agent text NOT NULL DEFAULT '',
  created_at integer NOT NULL
);
CREATE INDEX IF NOT EXISTS audit_logs_created_at_idx ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS audit_logs_action_idx ON audit_logs(action);

-- 6. DB-backed rate limits (safe across Workers isolates)
CREATE TABLE IF NOT EXISTS rate_limits (
  key text PRIMARY KEY NOT NULL,
  count integer NOT NULL DEFAULT 0,
  window_ends_at integer NOT NULL
);

-- 7. Media library (alt text required; storage keys are UUIDs)
CREATE TABLE IF NOT EXISTS media_assets (
  id text PRIMARY KEY NOT NULL,
  storage_key_base text NOT NULL UNIQUE,
  filename text NOT NULL,
  mime_type text NOT NULL,
  bytes integer NOT NULL CHECK (bytes >= 0),
  width integer NOT NULL DEFAULT 0,
  height integer NOT NULL DEFAULT 0,
  public_url text NOT NULL,
  variants_json text NOT NULL DEFAULT '[]',
  alt_text text NOT NULL CHECK (length(trim(alt_text)) > 0),
  tags_json text NOT NULL DEFAULT '[]',
  uploaded_by text NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at integer NOT NULL,
  updated_at integer NOT NULL
);

-- 8. Media usage reference tracker (prevents deleting images still referenced)
CREATE TABLE IF NOT EXISTS media_usages (
  media_id text NOT NULL REFERENCES media_assets(id) ON DELETE RESTRICT,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  field_path text NOT NULL,
  PRIMARY KEY (media_id, entity_type, entity_id, field_path)
);

-- 9. Site settings singleton (id = 1)
CREATE TABLE IF NOT EXISTS site_settings (
  id integer PRIMARY KEY NOT NULL CHECK (id = 1),
  site_name text NOT NULL,
  monogram text NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  role_title text NOT NULL,
  value_prop text NOT NULL,
  location text NOT NULL,
  email text NOT NULL,
  availability_label text NOT NULL,
  availability_enabled integer NOT NULL DEFAULT 1,
  favicon_url text NOT NULL DEFAULT '/favicon.svg',
  default_og_image_url text NOT NULL DEFAULT '/og-image.png',
  canonical_url text NOT NULL DEFAULT 'https://prashantdeuja.com.np/',
  language text NOT NULL DEFAULT 'en',
  analytics_id text NOT NULL DEFAULT '',
  robots_txt text NOT NULL DEFAULT 'User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
',
  copyright_text text NOT NULL,
  updated_at integer NOT NULL
);

-- 10. Theme tokens singleton (id = 1) — single source of truth for public CSS
CREATE TABLE IF NOT EXISTS theme_tokens (
  id integer PRIMARY KEY NOT NULL CHECK (id = 1),
  colors_json text NOT NULL,
  fonts_json text NOT NULL,
  type_scale_json text NOT NULL,
  spacing_json text NOT NULL,
  radii_json text NOT NULL,
  shadows_json text NOT NULL,
  container_max text NOT NULL DEFAULT '1280px',
  custom_css_raw text NOT NULL DEFAULT '',
  custom_css_sanitized text NOT NULL DEFAULT '',
  updated_at integer NOT NULL
);

-- 11. Navigation items (header & footer)
CREATE TABLE IF NOT EXISTS navigation_items (
  id text PRIMARY KEY NOT NULL,
  location text NOT NULL CHECK (location IN ('header', 'footer')),
  label text NOT NULL,
  href text NOT NULL,
  icon_name text NOT NULL DEFAULT '',
  is_cta integer NOT NULL DEFAULT 0,
  show_count_from text NULL CHECK (show_count_from IS NULL OR show_count_from IN ('work', 'process')),
  open_new_tab integer NOT NULL DEFAULT 0,
  sort_order integer NOT NULL DEFAULT 0,
  visible integer NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS navigation_order_idx ON navigation_items(location, sort_order);

-- 12. Social links
CREATE TABLE IF NOT EXISTS social_links (
  id text PRIMARY KEY NOT NULL,
  label text NOT NULL,
  href text NOT NULL,
  icon_name text NOT NULL,
  placement text NOT NULL DEFAULT 'both' CHECK (placement IN ('hero', 'footer', 'both')),
  sort_order integer NOT NULL DEFAULT 0,
  visible integer NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS social_links_order_idx ON social_links(sort_order);

-- 13. Pages (page builder blocks: draft vs published snapshots)
CREATE TABLE IF NOT EXISTS pages (
  id text PRIMARY KEY NOT NULL,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published')),
  published_at integer NULL,
  scheduled_for integer NULL,
  draft_blocks_json text NOT NULL DEFAULT '[]',
  published_blocks_json text NOT NULL DEFAULT '[]',
  seo_title text NOT NULL DEFAULT '',
  seo_description text NOT NULL DEFAULT '',
  seo_og_image_url text NOT NULL DEFAULT '',
  seo_canonical text NOT NULL DEFAULT '',
  seo_noindex integer NOT NULL DEFAULT 0,
  is_home integer NOT NULL DEFAULT 0,
  updated_by text NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at integer NOT NULL,
  updated_at integer NOT NULL
);

-- 14. Case studies (flexible block editor: draft vs published snapshots)
CREATE TABLE IF NOT EXISTS case_studies (
  id text PRIMARY KEY NOT NULL,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  year text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT '',
  timeline text NOT NULL DEFAULT '',
  tools_json text NOT NULL DEFAULT '[]',
  card_layout text NOT NULL DEFAULT 'desktop' CHECK (card_layout IN ('desktop', 'dual-web', 'dual-phone')),
  card_images_json text NOT NULL DEFAULT '[]',
  overview text NOT NULL DEFAULT '',
  outcome_summary text NOT NULL DEFAULT '',
  outcome_is_placeholder integer NOT NULL DEFAULT 0,
  live_url text NULL,
  repo_url text NULL,
  figma_url text NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published')),
  published_at integer NULL,
  scheduled_for integer NULL,
  sort_order integer NOT NULL DEFAULT 0,
  featured integer NOT NULL DEFAULT 1,
  draft_blocks_json text NOT NULL DEFAULT '[]',
  published_blocks_json text NOT NULL DEFAULT '[]',
  seo_title text NOT NULL DEFAULT '',
  seo_description text NOT NULL DEFAULT '',
  seo_og_image_url text NOT NULL DEFAULT '',
  seo_canonical text NOT NULL DEFAULT '',
  updated_by text NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at integer NOT NULL,
  updated_at integer NOT NULL
);
CREATE INDEX IF NOT EXISTS case_studies_order_idx ON case_studies(sort_order);
CREATE INDEX IF NOT EXISTS case_studies_status_idx ON case_studies(status);

-- 15. Version history snapshots (one-click restore)
CREATE TABLE IF NOT EXISTS revisions (
  id text PRIMARY KEY NOT NULL,
  entity_type text NOT NULL CHECK (entity_type IN ('page', 'case_study', 'theme', 'settings')),
  entity_id text NOT NULL,
  version_number integer NOT NULL,
  snapshot_json text NOT NULL,
  change_note text NOT NULL DEFAULT '',
  created_by text NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at integer NOT NULL
);
CREATE INDEX IF NOT EXISTS revisions_entity_idx ON revisions(entity_type, entity_id, version_number DESC);

-- 16. Redirects
CREATE TABLE IF NOT EXISTS redirects (
  id text PRIMARY KEY NOT NULL,
  from_path text NOT NULL UNIQUE,
  to_path text NOT NULL,
  status_code integer NOT NULL DEFAULT 301 CHECK (status_code IN (301, 302)),
  enabled integer NOT NULL DEFAULT 1,
  created_at integer NOT NULL
);

-- 17. Contact form inbox (private — owner only)
CREATE TABLE IF NOT EXISTS contact_messages (
  id text PRIMARY KEY NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL DEFAULT '',
  body text NOT NULL,
  status text NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  spam_score integer NOT NULL DEFAULT 0,
  ip_hash text NOT NULL DEFAULT '',
  created_at integer NOT NULL
);
CREATE INDEX IF NOT EXISTS contact_messages_created_idx ON contact_messages(created_at DESC);
