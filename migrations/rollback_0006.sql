-- Non-destructive rollback script for 0006_saved_posts.sql
-- Removes saved_posts index, table, and migration record.
-- Does NOT affect users, posts, likes, comments, notifications, or wallet records.

DROP INDEX IF EXISTS idx_saved_posts_uid_collection;
DROP TABLE IF EXISTS saved_posts;

DELETE FROM schema_migrations WHERE version = '0006_saved_posts';
