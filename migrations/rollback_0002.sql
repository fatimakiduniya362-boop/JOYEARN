-- Rollback note for 0002_wallet_ledger_expansion.sql
-- SQLite/D1 additive columns are backwards-compatible with v0001 queries.
-- To revert application state without losing user balances or transaction history:
-- 1. Roll back Worker code to prior deployment.
-- 2. Do NOT drop wallet_accounts or wallet_ledger columns containing user history.
DELETE FROM schema_migrations WHERE version = '0002_wallet_ledger_expansion';
