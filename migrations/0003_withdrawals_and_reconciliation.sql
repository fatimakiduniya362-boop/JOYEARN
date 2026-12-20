-- JoyEarn Cloudflare D1 Schema (v0003)
-- Strictly additive migration adding secure withdrawal requests and repeatable
-- migration reconciliation tracking while preserving all existing tables and rows.

CREATE TABLE IF NOT EXISTS withdrawals (
  id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  points INTEGER NOT NULL CHECK (points > 0),
  cash_amount_cents INTEGER NOT NULL CHECK (cash_amount_cents >= 10000 AND cash_amount_cents <= 50000),
  fee_percent REAL NOT NULL DEFAULT 2.0,
  fee_amount_cents INTEGER NOT NULL DEFAULT 0,
  net_amount_cents INTEGER NOT NULL DEFAULT 0,
  paid_amount_cents INTEGER NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL,
  account_details TEXT NOT NULL DEFAULT '',
  masked_account TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Submitted'
    CHECK (status IN ('Submitted', 'Under review', 'Verified', 'Pending', 'Paid', 'Rejected')),
  payment_reference TEXT,
  rejection_reason TEXT,
  admin_note TEXT,
  timeline_json TEXT NOT NULL DEFAULT '[]',
  idempotency_key TEXT,
  created_at TEXT NOT NULL,
  status_updated_at TEXT NOT NULL,
  processed_at TEXT,
  migrated_from TEXT,
  FOREIGN KEY (uid) REFERENCES users(uid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_withdrawals_uid_created
  ON withdrawals(uid, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_withdrawals_status_created
  ON withdrawals(status, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_withdrawals_uid_idempotency
  ON withdrawals(uid, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE TABLE IF NOT EXISTS migration_reconciliation_runs (
  run_id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('dry_run', 'applied', 'verified', 'failed')),
  before_counts_json TEXT NOT NULL DEFAULT '{}',
  after_counts_json TEXT NOT NULL DEFAULT '{}',
  balance_totals_json TEXT NOT NULL DEFAULT '{}',
  notes TEXT,
  created_at TEXT NOT NULL
);

INSERT OR IGNORE INTO schema_migrations (version, applied_at)
VALUES ('0003_withdrawals_and_reconciliation', datetime('now'));
