-- JoyEarn Cloudflare D1 Schema (v0006) — Additive Private Saved Posts & Favorites
-- Safe & idempotent: uses CREATE TABLE IF NOT EXISTS / CREATE INDEX IF NOT EXISTS / INSERT OR IGNORE.
-- Preserves 100% of existing users, posts, likes, comments, notifications, and wallet records.
-- No FK on posts(id) so Watch catalog items can also be bookmarked across devices.

CREATE TABLE IF NOT EXISTS saved_posts (
  uid TEXT NOT NULL,
  post_id TEXT NOT NULL,
  collection TEXT NOT NULL DEFAULT 'saved',
  created_at TEXT NOT NULL,
  PRIMARY KEY (uid, post_id, collection)
);

CREATE INDEX IF NOT EXISTS idx_saved_posts_uid_collection
  ON saved_posts(uid, collection, created_at DESC);

INSERT OR IGNORE INTO schema_migrations (version, applied_at)
VALUES ('0006_saved_posts', datetime('now'));
