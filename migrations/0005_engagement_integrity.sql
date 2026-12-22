-- JoyEarn Cloudflare D1 Schema (v0005) — Additive Engagement Integrity Tables
-- Safe & idempotent: uses CREATE TABLE IF NOT EXISTS / CREATE INDEX IF NOT EXISTS / INSERT OR IGNORE.
-- Preserves 100% of existing users, posts, likes, comments, notifications, and wallet records.

CREATE TABLE IF NOT EXISTS post_views (
  post_id TEXT NOT NULL,
  viewer_key TEXT NOT NULL,
  watch_seconds REAL NOT NULL DEFAULT 0,
  completed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (post_id, viewer_key),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_post_views_post ON post_views(post_id);

CREATE TABLE IF NOT EXISTS post_shares (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  actor_key TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_post_shares_post ON post_shares(post_id);

CREATE TABLE IF NOT EXISTS user_follows (
  follower_uid TEXT NOT NULL,
  target_uid TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (follower_uid, target_uid),
  FOREIGN KEY (follower_uid) REFERENCES users(uid) ON DELETE CASCADE,
  FOREIGN KEY (target_uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_user_follows_target ON user_follows(target_uid);

INSERT OR IGNORE INTO schema_migrations (version, applied_at)
VALUES ('0005_engagement_integrity', datetime('now'));
