-- JoyEarn Cloudflare D1 Schema (v0002)
-- Additive wallet ledger expansion supporting atomic server-side reward transactions,
-- full category balance preservation, idempotency, and audit history.
-- Preserves all existing rows in wallet_accounts and wallet_ledger.

ALTER TABLE wallet_accounts ADD COLUMN total_earned INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wallet_accounts ADD COLUMN today_points INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wallet_accounts ADD COLUMN today_date_key TEXT NOT NULL DEFAULT '';
ALTER TABLE wallet_accounts ADD COLUMN task_points INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wallet_accounts ADD COLUMN daily_reward_points INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wallet_accounts ADD COLUMN referral_points INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wallet_accounts ADD COLUMN eligible_points INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wallet_accounts ADD COLUMN total_eligible_points_earned INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wallet_accounts ADD COLUMN converted_usd_cents INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wallet_accounts ADD COLUMN conversion_count INTEGER NOT NULL DEFAULT 0;

ALTER TABLE wallet_ledger ADD COLUMN balance_after INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wallet_ledger ADD COLUMN activity_ref TEXT NOT NULL DEFAULT 'activity';
ALTER TABLE wallet_ledger ADD COLUMN category TEXT NOT NULL DEFAULT 'task_reward';
ALTER TABLE wallet_ledger ADD COLUMN status TEXT NOT NULL DEFAULT 'verified';
ALTER TABLE wallet_ledger ADD COLUMN sdk_verified INTEGER NOT NULL DEFAULT 0;

INSERT OR IGNORE INTO schema_migrations (version, applied_at)
VALUES ('0002_wallet_ledger_expansion', datetime('now'));
