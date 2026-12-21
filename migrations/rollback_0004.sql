-- Non-destructive rollback script for 0004_performance_indexes.sql
-- Dropping indexes does NOT affect any rows, balances, transactions, or uploads.
-- Safe to run after confirming no active migration lock.

DROP INDEX IF EXISTS idx_posts_public_feed_media;
DROP INDEX IF EXISTS idx_posts_uid_status_vis;
DROP INDEX IF EXISTS idx_post_likes_uid;
DROP INDEX IF EXISTS idx_notifications_target_unread;

DELETE FROM schema_migrations WHERE version = '0004_performance_indexes';
