-- JoyEarn Cloudflare D1 Performance Indexes (v0004)
-- Strictly additive: accelerates public feed media filters, per-user likes lookup,
-- profile post lists, and unread notification badge counts.

CREATE INDEX IF NOT EXISTS idx_posts_public_feed_media
  ON posts(status, visibility, media_kind, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_posts_uid_status_vis
  ON posts(uid, status, visibility, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_post_likes_uid
  ON post_likes(uid);

CREATE INDEX IF NOT EXISTS idx_notifications_target_unread
  ON notifications(target_uid, is_read, created_at DESC);

INSERT OR IGNORE INTO schema_migrations (version, applied_at)
VALUES ('0004_performance_indexes', datetime('now'));
