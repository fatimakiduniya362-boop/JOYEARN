-- JoyEarn Cloudflare D1 Schema (v0001)
-- Replaces Firebase Auth, Cloud Firestore, and Firebase Storage metadata
-- with Cloudflare-native D1 + private R2 + Queues.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  uid TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT 'Guest',
  bio TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '',
  is_guest INTEGER NOT NULL DEFAULT 1,
  is_admin INTEGER NOT NULL DEFAULT 0,
  email TEXT,
  source TEXT NOT NULL DEFAULT 'cloudflare_guest',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS uploads (
  upload_id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('video', 'image', 'audio')),
  total_bytes INTEGER NOT NULL,
  received_bytes INTEGER NOT NULL DEFAULT 0,
  multipart_upload_id TEXT,
  parts_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL CHECK (status IN ('uploading', 'processing', 'ready', 'cancelled')),
  media_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_uploads_uid ON uploads(uid);

CREATE TABLE IF NOT EXISTS media_objects (
  media_id TEXT PRIMARY KEY,
  r2_key TEXT NOT NULL UNIQUE,
  owner_uid TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('video', 'image', 'audio')),
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'unlisted', 'private')),
  created_at TEXT NOT NULL,
  FOREIGN KEY (owner_uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_media_owner ON media_objects(owner_uid);

CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  creator_name TEXT NOT NULL,
  creator_photo_url TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'other',
  entertainment_category TEXT,
  hashtags_json TEXT NOT NULL DEFAULT '[]',
  captions_text TEXT NOT NULL DEFAULT '',
  audio_track TEXT NOT NULL DEFAULT '',
  media_kind TEXT NOT NULL CHECK (media_kind IN ('video', 'photo', 'carousel', 'audio')),
  video_type TEXT NOT NULL,
  video_id TEXT,
  video_url TEXT,
  photo_urls_json TEXT NOT NULL DEFAULT '[]',
  audio_url TEXT,
  audio_duration TEXT,
  video_volume REAL NOT NULL DEFAULT 1.0,
  voice_volume REAL NOT NULL DEFAULT 1.0,
  thumbnail TEXT NOT NULL DEFAULT '',
  duration TEXT NOT NULL DEFAULT '0:00',
  is_short INTEGER NOT NULL DEFAULT 1,
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'unlisted', 'private')),
  comment_privacy TEXT NOT NULL DEFAULT 'public' CHECK (comment_privacy IN ('public', 'private')),
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('approved', 'pending', 'rejected')),
  report_count INTEGER NOT NULL DEFAULT 0,
  like_count INTEGER NOT NULL DEFAULT 0,
  comment_count INTEGER NOT NULL DEFAULT 0,
  view_count INTEGER NOT NULL DEFAULT 0,
  share_count INTEGER NOT NULL DEFAULT 0,
  storage_keys_json TEXT NOT NULL DEFAULT '[]',
  idempotency_key TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_posts_uid_idempotency
  ON posts(uid, idempotency_key)
  WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_posts_public_feed
  ON posts(status, visibility, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_owner
  ON posts(uid, created_at DESC);

CREATE TABLE IF NOT EXISTS post_likes (
  post_id TEXT NOT NULL,
  uid TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (post_id, uid),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  uid TEXT NOT NULL,
  parent_id TEXT,
  author_name TEXT NOT NULL,
  author_photo_url TEXT NOT NULL DEFAULT '',
  text TEXT NOT NULL,
  mentions_json TEXT NOT NULL DEFAULT '[]',
  like_count INTEGER NOT NULL DEFAULT 0,
  report_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id, created_at DESC);

CREATE TABLE IF NOT EXISTS comment_likes (
  comment_id TEXT NOT NULL,
  uid TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (comment_id, uid),
  FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE,
  FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  target_uid TEXT NOT NULL,
  actor_uid TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  type TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  post_id TEXT,
  comment_id TEXT,
  target_type TEXT,
  target_id TEXT,
  idempotency_key TEXT UNIQUE,
  delivery_status TEXT NOT NULL DEFAULT 'in_app_only',
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (target_uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_notifications_target
  ON notifications(target_uid, created_at DESC);

CREATE TABLE IF NOT EXISTS notification_preferences (
  uid TEXT PRIMARY KEY,
  new_content INTEGER NOT NULL DEFAULT 1,
  likes INTEGER NOT NULL DEFAULT 1,
  comments INTEGER NOT NULL DEFAULT 1,
  replies INTEGER NOT NULL DEFAULT 1,
  announcements INTEGER NOT NULL DEFAULT 1,
  account_notices INTEGER NOT NULL DEFAULT 1,
  security_notices INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  provider TEXT NOT NULL CHECK (provider IN ('webpush', 'onesignal', 'ntfy', 'webhook', 'fcm')),
  platform TEXT NOT NULL CHECK (platform IN ('web', 'android')),
  token_or_endpoint TEXT NOT NULL UNIQUE,
  keys_json TEXT,
  device_label TEXT,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_push_uid ON push_subscriptions(uid);

-- Preserves migrated user wallet balances, rewards, XP & transaction metadata from prior storage
CREATE TABLE IF NOT EXISTS wallet_accounts (
  uid TEXT PRIMARY KEY,
  joy_points INTEGER NOT NULL DEFAULT 0,
  eligible_usd_cents INTEGER NOT NULL DEFAULT 0,
  activity_xp INTEGER NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 0,
  migrated_from TEXT,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wallet_ledger (
  tx_id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  delta_points INTEGER NOT NULL DEFAULT 0,
  delta_xp INTEGER NOT NULL DEFAULT 0,
  reason TEXT NOT NULL,
  source TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_wallet_ledger_uid ON wallet_ledger(uid, created_at DESC);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'announcement',
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);

INSERT OR IGNORE INTO schema_migrations (version, applied_at)
VALUES ('0001_cloudflare_initial', datetime('now'));
