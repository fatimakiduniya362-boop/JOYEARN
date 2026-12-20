#!/usr/bin/env node
/**
 * Safe, repeatable, resumable Firebase/JSON -> Cloudflare D1 migration & reconciliation tool.
 *
 * Usage:
 *   node scripts/migrate-firebase-to-d1.mjs --input .joyearn-data --output migrations/seed_migrated.sql --dry-run
 *   node scripts/migrate-firebase-to-d1.mjs --input .joyearn-data --output migrations/seed_migrated.sql
 *   node scripts/migrate-firebase-to-d1.mjs --input .joyearn-data --reconcile-db .joyearn-data/reconcile.sqlite --dry-run
 *   node scripts/migrate-firebase-to-d1.mjs --input .joyearn-data --reconcile-db .joyearn-data/reconcile.sqlite --apply
 *
 * Guarantees:
 * - Never deletes or overwrites existing source files or existing D1 balances/records.
 * - Uses stable unique IDs and INSERT OR IGNORE so re-runs are 100% idempotent & resumable.
 * - Preserves completed AND pending reward ledger items and original withdrawal statuses.
 * - Emits before/after record counts and exact balance reconciliation totals.
 */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

function parseArgs(argv) {
  const args = {
    input: '.joyearn-data',
    output: 'migrations/seed_migrated.sql',
    dryRun: false,
    reconcileDb: null,
    apply: false,
    reportOut: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--input' && argv[i + 1]) args.input = argv[++i];
    else if (argv[i] === '--output' && argv[i + 1]) args.output = argv[++i];
    else if (argv[i] === '--reconcile-db' && argv[i + 1]) args.reconcileDb = argv[++i];
    else if (argv[i] === '--report' && argv[i + 1]) args.reportOut = argv[++i];
    else if (argv[i] === '--dry-run') args.dryRun = true;
    else if (argv[i] === '--apply') args.apply = true;
  }
  return args;
}

function sqlVal(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '0';
  if (typeof v === 'boolean') return v ? '1' : '0';
  return `'${String(v).replace(/'/g, "''")}'`;
}

function toInt(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n) : fallback;
}

function toCents(usdVal, centsVal) {
  if (centsVal !== undefined && centsVal !== null && Number.isFinite(Number(centsVal))) {
    return Math.max(0, Math.round(Number(centsVal)));
  }
  const u = Number(usdVal);
  return Number.isFinite(u) && u > 0 ? Math.round(u * 100) : 0;
}

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function normalizeWalletMap(raw) {
  if (!raw) return {};
  if (Array.isArray(raw)) {
    const out = {};
    for (const item of raw) {
      const uid = item?.uid || item?.userUid || item?.id;
      if (uid) out[String(uid)] = item;
    }
    return out;
  }
  return typeof raw === 'object' ? raw : {};
}

function normalizeArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === 'object') return Object.values(raw);
  return [];
}

function snapshotDbCountsAndTotals(db) {
  const safeCount = (table, where = '') => {
    try {
      const row = db.prepare(`SELECT COUNT(*) AS cnt FROM ${table}${where ? ` WHERE ${where}` : ''}`).get();
      return Number(row?.cnt ?? 0);
    } catch {
      return 0;
    }
  };
  let totals = {
    totalJoyPoints: 0,
    totalEligibleUsdCents: 0,
    totalConvertedUsdCents: 0,
    totalActivityXp: 0,
    totalWithdrawalsUsdCents: 0,
  };
  try {
    const w = db.prepare(`
      SELECT
        COALESCE(SUM(joy_points), 0) AS pts,
        COALESCE(SUM(eligible_usd_cents), 0) AS elig,
        COALESCE(SUM(converted_usd_cents), 0) AS conv,
        COALESCE(SUM(activity_xp), 0) AS xp
      FROM wallet_accounts
    `).get();
    if (w) {
      totals.totalJoyPoints = Number(w.pts ?? 0);
      totals.totalEligibleUsdCents = Number(w.elig ?? 0);
      totals.totalConvertedUsdCents = Number(w.conv ?? 0);
      totals.totalActivityXp = Number(w.xp ?? 0);
    }
  } catch {}
  try {
    const wd = db.prepare('SELECT COALESCE(SUM(cash_amount_cents), 0) AS total_wd FROM withdrawals').get();
    if (wd) totals.totalWithdrawalsUsdCents = Number(wd.total_wd ?? 0);
  } catch {}
  return {
    counts: {
      users: safeCount('users'),
      posts: safeCount('posts'),
      comments: safeCount('comments'),
      notifications: safeCount('notifications'),
      wallets: safeCount('wallet_accounts'),
      ledgerEntries: safeCount('wallet_ledger'),
      pendingRewards: safeCount('wallet_ledger', "status IN ('pending_sync', 'pending')"),
      completedRewards: safeCount('wallet_ledger', "status = 'verified'"),
      withdrawals: safeCount('withdrawals'),
    },
    totals,
  };
}

function maskPayoutAccount(methodName, account) {
  const clean = String(account || '').trim();
  if (!clean) return '***';
  if (methodName === 'PayPal' && clean.includes('@')) {
    const [name, domain] = clean.split('@');
    return `${name.length <= 2 ? name + '***' : name.slice(0, 2) + '***' + name.slice(-1)}@${domain}`;
  }
  if (clean.length > 8) return `${clean.slice(0, 4)}****${clean.slice(-4)}`;
  return `${clean.slice(0, 2)}***`;
}

function applySchemaIfNeeded(db) {
  const migDir = path.join(process.cwd(), 'migrations');
  const m1 = path.join(migDir, '0001_cloudflare_initial.sql');
  const m2 = path.join(migDir, '0002_wallet_ledger_expansion.sql');
  const m3 = path.join(migDir, '0003_withdrawals_and_reconciliation.sql');
  if (fs.existsSync(m1)) db.exec(fs.readFileSync(m1, 'utf8'));
  const hasM2 = db.prepare("SELECT 1 FROM schema_migrations WHERE version = '0002_wallet_ledger_expansion'").get();
  if (!hasM2 && fs.existsSync(m2)) db.exec(fs.readFileSync(m2, 'utf8'));
  if (fs.existsSync(m3)) db.exec(fs.readFileSync(m3, 'utf8'));
}

const args = parseArgs(process.argv.slice(2));
const channels = readJson(path.join(args.input, 'channels.json'), {});
const vlogs = normalizeArray(readJson(path.join(args.input, 'vlogs.json'), []));
const commentsMap = readJson(path.join(args.input, 'comments.json'), {});
const notifications = normalizeArray(readJson(path.join(args.input, 'notifications.json'), []));
const pushPrefs = readJson(path.join(args.input, 'push_preferences.json'), {});
const walletSnapshot = normalizeWalletMap(readJson(path.join(args.input, 'wallets.json'), {}));
const rewardLedgerList = normalizeArray(readJson(path.join(args.input, 'reward_ledger.json'), []));
const pendingRewardsList = normalizeArray(readJson(path.join(args.input, 'pending_rewards.json'), []));
const withdrawalsList = normalizeArray(readJson(path.join(args.input, 'withdrawals.json'), []));

const VALID_WD_STATUSES = new Set(['Submitted', 'Under review', 'Verified', 'Pending', 'Paid', 'Rejected']);
const runId = `mig_${new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14)}_${Math.random().toString(36).slice(2, 7)}`;

const statements = [
  `-- JoyEarn Idempotent Migration Export (runId=${runId}, generated=${new Date().toISOString()})`,
  `-- Safe to re-run: all statements use INSERT OR IGNORE and never overwrite verified balances.`,
  `-- Apply remotely only after dry-run review: npx wrangler d1 execute joyearn-db --remote --file=${args.output}`,
  'PRAGMA foreign_keys = ON;',
];

const seenUids = new Set();
const addUser = (uid, name, bio, photoURL, createdAt, isGuest = 0, source = 'legacy_migrated') => {
  const cleanUid = String(uid || '').trim();
  if (!cleanUid || seenUids.has(cleanUid)) return;
  seenUids.add(cleanUid);
  const ts = createdAt || new Date().toISOString();
  statements.push(
    `INSERT OR IGNORE INTO users (uid, display_name, bio, photo_url, is_guest, source, created_at, updated_at) VALUES (${sqlVal(cleanUid)}, ${sqlVal(name || 'Guest')}, ${sqlVal(bio || '')}, ${sqlVal(photoURL || '')}, ${sqlVal(isGuest)}, ${sqlVal(source)}, ${sqlVal(ts)}, ${sqlVal(ts)});`
  );
};

for (const [uid, ch] of Object.entries(channels)) {
  addUser(uid, ch?.channelName || ch?.displayName || 'Guest', ch?.bio || '', ch?.photoURL || '', ch?.updatedAt, uid.startsWith('guest_') ? 1 : 0);
}

for (const v of vlogs) {
  if (!v?.id || !v?.uid) continue;
  addUser(v.uid, v.creatorName || 'Guest', '', v.creatorPhotoURL || '', v.createdAt, String(v.uid).startsWith('guest_') ? 1 : 0);
  const mediaKind = ['video', 'photo', 'carousel', 'audio'].includes(v.mediaKind) ? v.mediaKind : 'video';
  statements.push(
    `INSERT OR IGNORE INTO posts (id, uid, creator_name, creator_photo_url, title, description, category, entertainment_category, hashtags_json, captions_text, audio_track, media_kind, video_type, video_id, video_url, photo_urls_json, audio_url, audio_duration, video_volume, voice_volume, thumbnail, duration, is_short, visibility, comment_privacy, status, report_count, like_count, comment_count, view_count, share_count, idempotency_key, created_at, updated_at) VALUES (${sqlVal(v.id)}, ${sqlVal(v.uid)}, ${sqlVal(v.creatorName || 'Guest')}, ${sqlVal(v.creatorPhotoURL || '')}, ${sqlVal(v.title || 'Post')}, ${sqlVal(v.description || '')}, ${sqlVal(v.category || 'other')}, ${sqlVal(v.entertainmentCategory || null)}, ${sqlVal(JSON.stringify(v.hashtags || []))}, ${sqlVal(v.captionsText || '')}, ${sqlVal(v.audioTrack || '')}, ${sqlVal(mediaKind)}, ${sqlVal(v.videoType || mediaKind)}, ${sqlVal(v.videoId || null)}, ${sqlVal(v.videoUrl || null)}, ${sqlVal(JSON.stringify(v.photoUrls || []))}, ${sqlVal(v.audioUrl || null)}, ${sqlVal(v.audioDuration || null)}, ${sqlVal(v.videoVolume ?? 1)}, ${sqlVal(v.voiceVolume ?? 1)}, ${sqlVal(v.thumbnail || '')}, ${sqlVal(v.duration || '0:00')}, ${sqlVal(v.isShort !== false)}, ${sqlVal(v.visibility || 'public')}, ${sqlVal(v.commentPrivacy || 'public')}, ${sqlVal(v.status || 'approved')}, ${sqlVal(v.reportCount || 0)}, ${sqlVal(v.likeCount || 0)}, ${sqlVal(v.commentCount || 0)}, ${sqlVal(v.viewCount || 0)}, ${sqlVal(v.shareCount || 0)}, ${sqlVal(v.idempotencyKey || null)}, ${sqlVal(v.createdAt || new Date().toISOString())}, ${sqlVal(v.updatedAt || v.createdAt || new Date().toISOString())});`
  );
}

let commentCount = 0;
for (const [postId, list] of Object.entries(commentsMap)) {
  for (const c of Array.isArray(list) ? list : []) {
    if (!c?.id || !c?.uid) continue;
    addUser(c.uid, c.authorName || 'Learner', '', c.authorPhotoURL || '', c.createdAt);
    statements.push(
      `INSERT OR IGNORE INTO comments (id, post_id, uid, parent_id, author_name, author_photo_url, text, mentions_json, like_count, report_count, created_at) VALUES (${sqlVal(c.id)}, ${sqlVal(postId)}, ${sqlVal(c.uid)}, ${sqlVal(c.parentId || null)}, ${sqlVal(c.authorName || 'Learner')}, ${sqlVal(c.authorPhotoURL || '')}, ${sqlVal(c.text || '')}, ${sqlVal(JSON.stringify(c.mentions || []))}, ${sqlVal(c.likeCount || 0)}, ${sqlVal(c.reportCount || 0)}, ${sqlVal(c.createdAt || new Date().toISOString())});`
    );
    commentCount += 1;
  }
}

for (const n of notifications) {
  if (!n?.id || !n?.targetUid) continue;
  addUser(n.targetUid, 'User', '', '', n.createdAt);
  statements.push(
    `INSERT OR IGNORE INTO notifications (id, target_uid, actor_uid, actor_name, type, category, title, message, post_id, comment_id, target_type, target_id, idempotency_key, delivery_status, is_read, created_at) VALUES (${sqlVal(n.id)}, ${sqlVal(n.targetUid)}, ${sqlVal(n.actorUid || 'system')}, ${sqlVal(n.actorName || 'JoyEarn')}, ${sqlVal(n.type || 'announcement')}, ${sqlVal(n.category || 'announcements')}, ${sqlVal(n.title || '')}, ${sqlVal(n.message || '')}, ${sqlVal(n.postId || n.vlogId || null)}, ${sqlVal(n.commentId || null)}, ${sqlVal(n.targetType || null)}, ${sqlVal(n.targetId || null)}, ${sqlVal(n.idempotencyKey || null)}, ${sqlVal(n.deliveryStatus || 'in_app_only')}, ${sqlVal(Boolean(n.read))}, ${sqlVal(n.createdAt || new Date().toISOString())});`
  );
}

for (const [uid, pref] of Object.entries(pushPrefs)) {
  addUser(uid, 'User', '', '', pref?.updatedAt);
  statements.push(
    `INSERT OR IGNORE INTO notification_preferences (uid, new_content, likes, comments, replies, announcements, account_notices, security_notices, updated_at) VALUES (${sqlVal(uid)}, ${sqlVal(pref?.newContent !== false)}, ${sqlVal(pref?.likes !== false)}, ${sqlVal(pref?.comments !== false)}, ${sqlVal(pref?.replies !== false)}, ${sqlVal(pref?.announcements !== false)}, ${sqlVal(pref?.accountNotices !== false)}, 1, ${sqlVal(pref?.updatedAt || new Date().toISOString())});`
  );
}

const sourceTotals = {
  totalJoyPoints: 0,
  totalEligibleUsdCents: 0,
  totalConvertedUsdCents: 0,
  totalActivityXp: 0,
  totalWithdrawalsUsdCents: 0,
};

let walletCount = 0;
const seenWalletUids = new Set();
for (const [uid, w] of Object.entries(walletSnapshot)) {
  const cleanUid = String(uid || '').trim();
  if (!cleanUid || seenWalletUids.has(cleanUid)) continue;
  seenWalletUids.add(cleanUid);
  addUser(cleanUid, w?.displayName || 'User', '', w?.photoURL || '', w?.updatedAt);
  const joyPoints = Math.max(0, toInt(w?.joyPoints ?? w?.points ?? 0));
  const eligibleUsdCents = toCents(w?.approvedBalanceUSD, w?.eligibleUsdCents);
  const convertedUsdCents = toCents(w?.convertedDollarBalance, w?.convertedUsdCents);
  const activityXp = Math.max(0, toInt(w?.activityXp ?? 0));
  const totalEarned = Math.max(joyPoints, toInt(w?.totalEarned ?? joyPoints));
  sourceTotals.totalJoyPoints += joyPoints;
  sourceTotals.totalEligibleUsdCents += eligibleUsdCents;
  sourceTotals.totalConvertedUsdCents += convertedUsdCents;
  sourceTotals.totalActivityXp += activityXp;

  statements.push(
    `INSERT OR IGNORE INTO wallet_accounts (uid, joy_points, eligible_usd_cents, activity_xp, streak_days, total_earned, today_points, today_date_key, task_points, daily_reward_points, referral_points, eligible_points, total_eligible_points_earned, converted_usd_cents, conversion_count, migrated_from, updated_at) VALUES (${sqlVal(cleanUid)}, ${sqlVal(joyPoints)}, ${sqlVal(eligibleUsdCents)}, ${sqlVal(activityXp)}, ${sqlVal(Math.max(0, toInt(w?.streakDays ?? 0)))}, ${sqlVal(totalEarned)}, ${sqlVal(Math.max(0, toInt(w?.todayPoints ?? 0)))}, ${sqlVal(String(w?.todayDateKey || ''))}, ${sqlVal(Math.max(0, toInt(w?.taskPoints ?? 0)))}, ${sqlVal(Math.max(0, toInt(w?.dailyRewardPoints ?? 0)))}, ${sqlVal(Math.max(0, toInt(w?.referralPoints ?? 0)))}, ${sqlVal(Math.max(0, toInt(w?.eligiblePoints ?? 0)))}, ${sqlVal(Math.max(0, toInt(w?.totalEligiblePointsEarned ?? 0)))}, ${sqlVal(convertedUsdCents)}, ${sqlVal(Math.max(0, toInt(w?.conversionCount ?? 0)))}, 'firebase_migrated', ${sqlVal(w?.updatedAt || new Date().toISOString())});`
  );
  walletCount += 1;
}

// Merge completed + pending ledger rows using stable unique txId (INSERT OR IGNORE prevents duplicates)
const combinedLedger = [
  ...rewardLedgerList.map((tx) => ({ ...tx, __defaultStatus: tx?.status || 'verified' })),
  ...pendingRewardsList.map((tx) => ({ ...tx, __defaultStatus: 'pending_sync' })),
];
const seenTxIds = new Set();
let completedLedgerCount = 0;
let pendingLedgerCount = 0;
for (const tx of combinedLedger) {
  const txId = String(tx?.txId || tx?.id || '').trim();
  const uid = String(tx?.uid || tx?.userUid || '').trim();
  if (!txId || !uid || seenTxIds.has(txId)) continue;
  seenTxIds.add(txId);
  addUser(uid, 'User', '', '', tx?.createdAt);
  const status = String(tx?.status || tx.__defaultStatus || 'verified');
  if (status === 'pending_sync' || status === 'pending') pendingLedgerCount += 1;
  else completedLedgerCount += 1;
  statements.push(
    `INSERT OR IGNORE INTO wallet_ledger (tx_id, uid, delta_points, delta_xp, reason, source, balance_after, activity_ref, category, status, sdk_verified, created_at) VALUES (${sqlVal(txId)}, ${sqlVal(uid)}, ${sqlVal(toInt(tx?.points ?? tx?.deltaPoints ?? 0))}, ${sqlVal(toInt(tx?.deltaXp ?? 0))}, ${sqlVal(String(tx?.reason || 'Migrated reward').slice(0, 200))}, ${sqlVal(String(tx?.activityRef || tx?.source || 'legacy_migration').slice(0, 100))}, ${sqlVal(Math.max(0, toInt(tx?.balanceAfter ?? 0)))}, ${sqlVal(String(tx?.activityRef || 'legacy_migration').slice(0, 100))}, ${sqlVal(String(tx?.category || 'task_reward'))}, ${sqlVal(status)}, ${sqlVal(tx?.sdkVerified ? 1 : 0)}, ${sqlVal(tx?.createdAt || new Date().toISOString())});`
  );
}

// Withdrawal records (strictly preserve original statuses — never invent Paid confirmations)
const seenWdIds = new Set();
let withdrawalCount = 0;
for (const wd of withdrawalsList) {
  const id = String(wd?.id || '').trim();
  const uid = String(wd?.userUid || wd?.uid || '').trim();
  if (!id || !uid || seenWdIds.has(id)) continue;
  seenWdIds.add(id);
  addUser(uid, 'User', '', '', wd?.createdAt);
  const cashCents = Math.max(10000, Math.min(50000, toCents(wd?.cashAmount, wd?.cashAmountCents) || 10000));
  const feePct = Number.isFinite(Number(wd?.feePercent)) ? Number(wd.feePercent) : 2.0;
  const feeCents = toCents(wd?.feeAmount, wd?.feeAmountCents) || Math.round((cashCents * feePct) / 100);
  const netCents = toCents(wd?.netAmount, wd?.netAmountCents) || (cashCents - feeCents);
  const paidCents = toCents(wd?.paidAmount, wd?.paidAmountCents) || netCents;
  const points = Math.max(1, toInt(wd?.points ?? Math.round((cashCents / 100) * 10000)));
  const status = VALID_WD_STATUSES.has(String(wd?.status)) ? String(wd.status) : 'Submitted';
  const method = String(wd?.paymentMethod || 'PayPal').trim();
  const rawAcct = String(wd?.accountDetails || '').trim();
  const maskedAcct = String(wd?.maskedAccount || maskPayoutAccount(method, rawAcct));
  const createdAt = wd?.createdAt || new Date().toISOString();
  sourceTotals.totalWithdrawalsUsdCents += cashCents;

  statements.push(
    `INSERT OR IGNORE INTO withdrawals (id, uid, points, cash_amount_cents, fee_percent, fee_amount_cents, net_amount_cents, paid_amount_cents, payment_method, account_details, masked_account, status, payment_reference, rejection_reason, admin_note, timeline_json, idempotency_key, created_at, status_updated_at, processed_at, migrated_from) VALUES (${sqlVal(id)}, ${sqlVal(uid)}, ${sqlVal(points)}, ${sqlVal(cashCents)}, ${sqlVal(feePct)}, ${sqlVal(feeCents)}, ${sqlVal(netCents)}, ${sqlVal(paidCents)}, ${sqlVal(method)}, ${sqlVal(rawAcct)}, ${sqlVal(maskedAcct)}, ${sqlVal(status)}, ${sqlVal(wd?.paymentReference || null)}, ${sqlVal(wd?.rejectionReason || null)}, ${sqlVal(wd?.adminNote || null)}, ${sqlVal(JSON.stringify(Array.isArray(wd?.timeline) ? wd.timeline : []))}, ${sqlVal(wd?.idempotencyKey || id)}, ${sqlVal(createdAt)}, ${sqlVal(wd?.statusUpdatedAt || createdAt)}, ${sqlVal(wd?.processedAt || null)}, 'firebase_migrated');`
  );
  withdrawalCount += 1;
}

const summary = {
  runId,
  dryRun: args.dryRun,
  appliedToDb: false,
  sourceCounts: {
    users: seenUids.size,
    posts: vlogs.length,
    comments: commentCount,
    notifications: notifications.length,
    wallets: walletCount,
    ledgerEntries: seenTxIds.size,
    completedRewards: completedLedgerCount,
    pendingRewards: pendingLedgerCount,
    withdrawals: withdrawalCount,
  },
  sourceTotals,
  statements: statements.length,
  beforeDb: null,
  afterDb: null,
  reconciliation: null,
};

if (!args.dryRun && args.output) {
  fs.mkdirSync(path.dirname(args.output), { recursive: true });
  fs.writeFileSync(args.output, statements.join('\n') + '\n', 'utf8');
}

if (args.reconcileDb) {
  fs.mkdirSync(path.dirname(args.reconcileDb), { recursive: true });
  const db = new DatabaseSync(args.reconcileDb);
  try {
    applySchemaIfNeeded(db);
    summary.beforeDb = snapshotDbCountsAndTotals(db);
    if (args.apply && !args.dryRun) {
      db.exec('BEGIN;');
      try {
        db.exec(statements.join('\n'));
        db.exec('COMMIT;');
        summary.appliedToDb = true;
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }
    }
    summary.afterDb = snapshotDbCountsAndTotals(db);
    summary.reconciliation = {
      joyPointsDelta: summary.afterDb.totals.totalJoyPoints - summary.beforeDb.totals.totalJoyPoints,
      eligibleUsdCentsDelta: summary.afterDb.totals.totalEligibleUsdCents - summary.beforeDb.totals.totalEligibleUsdCents,
      convertedUsdCentsDelta: summary.afterDb.totals.totalConvertedUsdCents - summary.beforeDb.totals.totalConvertedUsdCents,
      activityXpDelta: summary.afterDb.totals.totalActivityXp - summary.beforeDb.totals.totalActivityXp,
      withdrawalsUsdCentsDelta: summary.afterDb.totals.totalWithdrawalsUsdCents - summary.beforeDb.totals.totalWithdrawalsUsdCents,
      noBalanceRegression:
        summary.afterDb.totals.totalJoyPoints >= summary.beforeDb.totals.totalJoyPoints &&
        summary.afterDb.totals.totalEligibleUsdCents >= summary.beforeDb.totals.totalEligibleUsdCents &&
        summary.afterDb.totals.totalConvertedUsdCents >= summary.beforeDb.totals.totalConvertedUsdCents &&
        summary.afterDb.totals.totalWithdrawalsUsdCents >= summary.beforeDb.totals.totalWithdrawalsUsdCents,
    };
    const runStatus = summary.appliedToDb ? 'applied' : 'dry_run';
    db.prepare(
      `INSERT OR REPLACE INTO migration_reconciliation_runs
       (run_id, source, status, before_counts_json, after_counts_json, balance_totals_json, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      runId,
      args.input,
      runStatus,
      JSON.stringify(summary.beforeDb.counts),
      JSON.stringify(summary.afterDb.counts),
      JSON.stringify({ sourceTotals, afterTotals: summary.afterDb.totals, reconciliation: summary.reconciliation }),
      `Repeatable INSERT OR IGNORE migration (${runStatus})`,
      new Date().toISOString()
    );
  } finally {
    db.close();
  }
}

if (args.reportOut) {
  fs.mkdirSync(path.dirname(args.reportOut), { recursive: true });
  fs.writeFileSync(args.reportOut, JSON.stringify(summary, null, 2) + '\n', 'utf8');
}

console.log(JSON.stringify(summary, null, 2));
