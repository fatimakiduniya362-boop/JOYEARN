# JoyEarn Cloudflare-Native Backend Migration Guide

JoyEarn's media upload, database, guest identity, social feed, likes/comments, profile, and background notification queue now run on **Cloudflare Workers + private R2 + D1 + Queues** with zero Firebase Storage, zero Firebase Anonymous Auth, and zero Firebase Cloud Messaging required.

## 1. Provision Cloudflare Resources (Owner-Only)

Run these commands locally after `npx wrangler login`:

```bash
# 1. Create the D1 SQL database (save the printed database_id)
npx wrangler d1 create joyearn-db

# 2. Create the PRIVATE R2 media bucket (never enable public r2.dev access!)
npx wrangler r2 bucket create joyearn-media-private

# 3. Create the Cloudflare Queue for background notification jobs
npx wrangler queues create joyearn-notifications

# 4. Set a strong random HMAC secret for signed guest sessions (server-only)
openssl rand -hex 32 | npx wrangler secret put SESSION_HMAC_SECRET
```

### Optional Provider-Agnostic Push Notification Secrets (Server-Only)
Configure any one of these if you want off-device push delivery (in-app notifications and Queue jobs work without them):

```bash
# Option A: OneSignal
npx wrangler secret put ONESIGNAL_APP_ID
npx wrangler secret put ONESIGNAL_REST_API_KEY

# Option B: Generic signed webhook (n8n, custom relay, etc.)
npx wrangler secret put PUSH_WEBHOOK_URL
npx wrangler secret put PUSH_WEBHOOK_SECRET

# Option C: ntfy topic URL
npx wrangler secret put NTFY_TOPIC_URL
```

## 2. Bind Resources in `wrangler.jsonc`

Copy `wrangler.cloudflare-bindings.example.jsonc` into `wrangler.jsonc` and replace `<REPLACE_WITH_OUTPUT_OF_WRANGLER_D1_CREATE>` with the real `database_id` from step 1.

## 3. Apply the D1 Schema

```bash
# Remote production D1
npx wrangler d1 execute joyearn-db --remote --file=./migrations/0001_cloudflare_initial.sql
```

## 4. Migrate Existing Genuine Data (Idempotent)

If you have exported JSON data (users, posts, comments, notifications, preferences, wallet accounts/ledger), run:

```bash
# Dry-run validation first
node scripts/migrate-firebase-to-d1.mjs --input=./backup-export.json --output=/tmp/joyearn-import.sql --dry-run

# Generate SQL import (uses INSERT OR IGNORE; preserves UIDs, balances, history)
node scripts/migrate-firebase-to-d1.mjs --input=./backup-export.json --output=/tmp/joyearn-import.sql

# Apply to production D1
npx wrangler d1 execute joyearn-db --remote --file=/tmp/joyearn-import.sql
```

## 5. Build & Deploy

```bash
npm run build
npx wrangler deploy
```

## 6. Verify Production

```bash
curl -s https://joyearn.fatimakiduniya362.workers.dev/api/v1/health/cloudflare
# Expected: {"backend":"cloudflare","d1Bound":true,"r2Bound":true,"queueBound":true,"hmacSecretConfigured":true,...}
```

## 7. Rollback (If Ever Needed)

```bash
npx wrangler d1 execute joyearn-db --remote --file=./migrations/rollback_0001.sql
```

Full pre-migration source backup archive: `/tmp/joyearn-backup-cf-migration-20261219.tar.gz`.
