-- Rollback script for JoyEarn Cloudflare D1 Schema (v0001)
-- WARNING: Only run after exporting a verified backup via wrangler d1 export.

PRAGMA foreign_keys = OFF;

DROP TABLE IF EXISTS announcements;
DROP TABLE IF EXISTS wallet_ledger;
DROP TABLE IF EXISTS wallet_accounts;
DROP TABLE IF EXISTS push_subscriptions;
DROP TABLE IF EXISTS notification_preferences;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS comment_likes;
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS post_likes;
DROP TABLE IF EXISTS posts;
DROP TABLE IF EXISTS media_objects;
DROP TABLE IF EXISTS uploads;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS schema_migrations;

PRAGMA foreign_keys = ON;
