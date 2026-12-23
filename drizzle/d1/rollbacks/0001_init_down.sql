-- ============================================================================
-- drizzle/d1/rollbacks/0001_init_down.sql — Rollback for D1 0001_init.sql
-- WARNING: Permanently drops all CMS tables in safe FK dependency order.
-- Take a JSON backup export or D1 export before executing.
-- ============================================================================

DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS redirects;
DROP TABLE IF EXISTS revisions;
DROP TABLE IF EXISTS case_studies;
DROP TABLE IF EXISTS pages;
DROP TABLE IF EXISTS social_links;
DROP TABLE IF EXISTS navigation_items;
DROP TABLE IF EXISTS theme_tokens;
DROP TABLE IF EXISTS site_settings;
DROP TABLE IF EXISTS media_usages;
DROP TABLE IF EXISTS media_assets;
DROP TABLE IF EXISTS rate_limits;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS password_reset_tokens;
DROP TABLE IF EXISTS two_factor;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS users;
