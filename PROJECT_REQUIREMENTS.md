# JoyEarn — Project Requirements & Permanent Engineering Record

## 1. Identity & Constraints
- **Application**: JoyEarn
- **Android Package ID**: `com.joyearn.rewards.learning`
- **Version**: `1.2.1` (build `3`, `minSdk 21`, `targetSdk 35`, `compileSdk 35`)
- **Cloudflare Worker Target**: `https://joyearn.fatimakiduniya362.workers.dev`
- **Repository Status**: `/app/applet` is currently **not** a Git repository (`git status` returns `fatal: not a git repository`). No commits exist inside this workspace.

## 2. Non-Negotiable Architecture Rules
1. **Login-Free Launch**: App opens directly on the original JoyEarn Home screen with no mandatory login gate or splash redirect.
2. **Backend Platform**: Cloudflare-native backend (Workers, D1, private R2, Queues, HMAC-signed guest sessions). **Do not** reintroduce Firebase Storage, Firebase Anonymous Auth, or Firebase Cloud Messaging.
3. **Preserve Existing Systems**: Keep Wallet, Rewards, JoyPoints, AdMob, Tasks, Learn, Watch, Reels, Profile, Notifications, navigation, branding, package ID, and user records intact.
4. **Car Racing Visual Lock**: Preserve all 6 racers (`TurboMax`, `SpeedRider`, `You`, `RacerPro`, `NitroKing`, `FastLane`), original car models, coastal sunset track, gantry, animated backdrop props (helicopter, hot air balloon, Ferris wheel, sailboat), levels `0–9`, HUD, sounds, controls, and Level-0 progression.
5. **Evidence Rule**: Never claim live deployment, device verification, or visual screenshot verification without actually performing it.

## 3. Verified Backup Archives
- Cloudflare migration backup: `/tmp/joyearn-backup-cf-migration-20261219.tar.gz` (`117M`)
- Car game pre-fix backup: `/tmp/joyearn-backup-car-game-20261220.tar.gz` (`45K`, containing `src/racing`, `src/services/carRacingEngine.ts`, `src/services/carRacingStorage.ts`, `src/components/CarRacingGameModal.tsx`, and `tests/carRacingGame.test.ts`)
- Android & wallet pre-fix backup: `/tmp/joyearn-backup-android-wallet-20261220.tar.gz` (`63K`, 9 files backed up including `AndroidManifest.xml`, `JoyEarnWebViewActivity.java`, deleted orphaned `JoyEarnFirebaseMessagingService.java`, `shared/cloudflareSocialApi.ts`, `pointsLedgerService.ts`, `src/index.css`, `AndroidBottomNav.tsx`, and `CarRacingGameModal.tsx`)
- Performance & AdMob pre-fix backup: `/tmp/joyearn-backup-perf-admob-20261220.tar.gz` (`3.7M`, covering `src/`, `shared/`, `android-studio-project/app/build.gradle`, `AndroidManifest.xml`, `java/`, `proguard-rules.pro`, `public/app-ads.txt`, `vite.config.ts`, `worker.ts`, and `.env.example`)
- Critical AdMob repair pre-fix backup: `/tmp/joyearn-backup-admob-critical-20261220.tar.gz` (`3.7M`)
- Advertising execution repair pre-fix backup: `/tmp/joyearn-backup-ad-execution-20261220.tar.gz` (`3.8M`)
- Master performance, R2 rollback & AppCreator24 pre-fix backup: `backups/joyearn-backup-master-20261221.tar.gz` (`39M`)
- Vehicle uniformity & quiz startup preload pre-fix backup: `backups/joyearn-backup-vehicle-and-perf-20261221.tar.gz` (`77K`)

## 4. Major Completed Implementations
- **Login Removal**: Removed mandatory sign-in gate while preserving safe unauthenticated behavior and existing accounts/records.
- **Cloudflare-Native Backend Migration**:
  - Wired `/shared/cloudflareSocialApi.ts` into `/worker.ts` (R2, D1, Queue consumer, credentialed CORS with `X-Upload-Offset`, `/api/v1/media/thumbnail`, owner-checked `PUT /api/v1/channels/:uid`).
  - Removed all `firebase/storage` imports from `src/` and replaced anonymous auth with Cloudflare HMAC-signed guest sessions.
  - Replaced `public/firebase-messaging-sw.js` with `public/joyearn-push-sw.js` and decoupled Android push (`JoyEarnNotificationHelper.java`, updated `JoyEarnPushBridge.java` and `JoyEarnWebViewActivity.java`).
  - Verified with `tests/cloudflareBackendE2E.test.ts` (12/12) and production dry-run build.
- **Cloudflare D1 Atomic Wallet Ledger Backend** (`2026-12-20`):
  - Added strictly additive migration `migrations/0002_wallet_ledger_expansion.sql` (and non-destructive note `migrations/rollback_0002.sql`) expanding `wallet_accounts` and `wallet_ledger` while preserving all existing rows.
  - Implemented owner-scoped `GET /api/v1/wallet/balance` and atomic `POST /api/v1/wallet/transactions` in `shared/cloudflareSocialApi.ts` (served by `worker.ts`) using HMAC-verified caller UID, parameterized SQLite/D1 `db.batch([...])` guards, idempotent duplicate handling (`200 duplicate`), cross-user `tx_id` conflict (`409`), insufficient balance rejection (`400`), non-cash XP isolation, and reward integrity checks.
  - Wired Cloudflare-first routing into `src/services/pointsLedgerService.ts` (`executeCommitAtomicPointsTransaction`, `executeLoadVerifiedUserBalance`, and guarded `commitVerifiedRewardedAdPerk`) so Cloudflare session users bypass Firestore RPCs entirely (zero `permission-denied` errors; offline/503 holds rewards safely in `pendingTxs`).
- **Cloudflare D1 Withdrawals, Server/Worker Parity & Reconciliation** (`2026-12-20`):
  - Added strictly additive migration `migrations/0003_withdrawals_and_reconciliation.sql` (and non-destructive note `migrations/rollback_0003.sql`) adding `withdrawals` and `migration_reconciliation_runs`.
  - Implemented owner-scoped `GET/POST /api/v1/wallet/withdrawals` and admin-scoped `GET /api/v1/admin/withdrawals` + `PATCH /api/v1/admin/withdrawals/:id` in `shared/cloudflareSocialApi.ts` (enforcing `$100–$500` whole-dollar bounds, server-computed `2%` fee, forced `'Submitted'` status, masked payout accounts, idempotency keys, one-active-request guard, `2`/month limit, atomic balance deduction, and double-refund-proof rejection refunds).
  - Routed `submitWithdrawalRequestToCloud`, `loadUserWithdrawals`, `loadPaginatedWithdrawalsForAdmin`, and `updateWithdrawalStatus` in `src/services/firestoreService.ts` through Cloudflare D1 with zero silent Firestore fallback when a Cloudflare session is active.
  - Mounted the identical `dispatchCloudflareSocialApi` handler inside local Express `server.ts` (`node:sqlite`-backed D1 adapter applying `0001`–`0003`) for `/api/v1/wallet/*` and `/api/v1/admin/withdrawals*` — zero duplicated Wallet/Withdrawal code.
  - Upgraded `scripts/migrate-firebase-to-d1.mjs` into a repeatable, resumable migration & reconciliation tool preserving wallets, completed & pending rewards, and withdrawals with before/after counts and balance totals (`--reconcile-db`, `--apply`, `--dry-run`).
  - Added missing R8 `-keep` rules for `JoyEarnPushBridge` and `JoyEarnNotificationHelper` in `proguard-rules.pro` and `windowLayoutInDisplayCutoutMode="shortEdges"` in `styles.xml`.
  - **Remaining Legacy Firestore Files (28 files still import `firebase/firestore` for legacy Firebase-only accounts/features)**: core wallet/withdrawal calls bypass Firestore under Cloudflare sessions; secondary modules (`AdminSettingsComponents`, `SettingsModal`, `StreakLeaderboardModal`, `TopEarnersSection`, `accountSecurityService`, `adEngineService`, `advertiserPortalService`, `appSettingsService`, `appUpdateService`, `carRacingStorage`, `dataSaverService`, `engagementService`, `gameTasksService`, `learningStreakService`, `liveStreamService`, `monthlyPoolService`, `notificationPreferencesService`, `offlineLearningService`, `pointsResetMigrationService`, `referralService`, `rotationConfigService`, `sponsorAdsService`, `userSocialSettingsService`, `videoAdminService`, `videoAnalyticsService`, `vlogService`) plus legacy fallback branches in `firestoreService.ts` and `pointsLedgerService.ts` remain.
- **Android Mobile Compatibility & Safe-Area Fixes** (`2026-12-20`):
  - Added `android:windowSoftInputMode="adjustResize"` on both `MainActivity` and `JoyEarnWebViewActivity` in `AndroidManifest.xml`.
  - Deleted orphaned Gradle-breaking `JoyEarnFirebaseMessagingService.java` (zero references; `firebase-messaging` already removed from `app/build.gradle`; archived in backup).
  - Disabled pinch/zoom controls, horizontal scrollbar, and overscroll glow in `JoyEarnWebViewActivity.java`.
  - Added `max-width: 100%`, `overscroll-behavior-y: none`, `-webkit-tap-highlight-color: transparent`, and `touch-action: manipulation` in `src/index.css`.
  - Tightened `AndroidBottomNav.tsx` horizontal padding (`px-1 min-[360px]:px-2`) for `320×568` phones.
  - Added `env(safe-area-inset-*)` HUD/control positioning and narrow-screen (`max-[360px]`) sizing in `src/components/CarRacingGameModal.tsx`.
- **Car Racing Overlap & Spacing Permanent Fix** (`2026-12-20`):
  - Unified engine/renderer geometry constants in `src/services/carRacingEngine.ts` (3 clean lanes `[-0.62, 0.0, 0.62]` aligned to painted dividers at `-0.34 / +0.34`).
  - Added rival AI traffic lookahead, following-distance braking, safe swept lane-change checks, and yielding behavior.
  - Added deterministic 3-iteration rival-vs-rival and player-vs-rival separation solver plus guaranteed front-to-back all-6-car non-overlap fallback invariant.
  - Fixed perspective projection in `src/racing/coastalCanvasRenderer.ts`: continuous `projectRelToRow` interpolation, continuous `relDist` sorting, lane-width-proportional rival scaling (removed oversized `0.22` floor that caused mobile/horizon overlap), and `PLAYER_CAMERA_OFFSET_METERS = 28` camera-to-player lane alignment.
  - Verified with `tests/carRacingGame.test.ts` and `tests/carRacingSpacing.test.ts` (15,000 endurance ticks across Levels 0, 3, and 9, forced stacks, guardrail pinning, rear-end ramming, and portrait/landscape projection checks).
- **AdMob Clean Replacement & Startup Loading Speed Optimization** (`2026-12-20`):
  - Removed all 7 old hardcoded production AdMob IDs from active production code (`shared/adPlatformValidation.ts`, `src/services/adMobService.ts`, `android-studio-project/app/build.gradle`, `android-studio-project/local.properties.example`), kept `pub-6394573678638730` unchanged in `public/app-ads.txt` / `worker.ts`, and documented the 7 required replacement slots in `ADMOB_NEW_CONFIG_TEMPLATE.md`.
  - Centralized validation (`validateProductionAdMobConfig`, `isValidProductionAdMobAppId`, `isValidProductionAdMobUnitId`), kept Google test IDs strictly isolated to debug/dev mode, made `initializeAdMob()` strictly idempotent on Web, and hardened `JoyEarnAdsController.initializeMobileAdsOnce()` against empty/malformed/test App IDs in release builds.
  - Gated production ad initialization/preloading/showing until all 7 valid distinct owner-supplied production IDs are provided.
  - Lazy-loaded heavy non-startup tabs, games, modals, owner console, camera studio, and quiz dataset (`ALL_QUIZZES`) in `src/App.tsx`, gated closed modals from mounting/fetching on startup, deferred non-critical startup work (`adMobManager`, `syncFrequencyConfigFromServer`, `registerWebPushServiceWorkerSafe`, `fetchWeeklyLeaderboard`) via `requestIdleCallback`, and removed coarse `feature-*` and `vendor-charts` `manualChunks` in `vite.config.ts` (including `scheduler` in `vendor-react`).
  - Measured entry chunk `index-*.js` dropped from **`2,267.1 kB` (`471.4 kB` gzip)** to **`610.6 kB` (`159.0 kB` gzip)** (`-73.1%` minified / `-66.3%` gzip). `vendor-charts`, `AdminWithdrawalModal`, `VlogsSection`, `PersonalDashboardModal`, `vendor-vision`, `vendor-physics`, and all game modals are excluded from initial `dist/index.html` preloads (`TOTAL STARTUP JS: 2,624.9 kB minified / 666.6 kB gzip`).
- **Startup Performance Round 2, R2 Rollback & AppCreator24 Wrapper Compatibility** (`2026-12-21`):
  - **Performance**: Split `ALL_QUIZZES` out of `src/data/mockData.ts` (`data-content` dropped from `605.45 kB` to `56.33 kB` / `18.30 kB` gzip), made Google Fonts non-blocking + added zero-JS JoyEarn skeleton in `index.html`, reduced `STARTUP_WATCHDOG_TIMEOUT_MS` to `6500L` / removed pre-`loadUrl()` `cookieManager.flush()` / deferred ads init in `JoyEarnWebViewActivity.java`, lowered auth fallback wait to `250ms` in `platformApiService.ts`, added `4500ms` timeout + dedupe + `30s` TTL cache in `adEngineService.ts`, added `migrations/0004_performance_indexes.sql` (auto-applied in local `server.ts`), and added `before` cursor pagination + `Cache-Control: public, max-age=10, stale-while-revalidate=30` on global `GET /api/v1/vlogs`.
  - **R2 Rollback (`JE-021`)**: Added owner-scoped `DELETE /api/v1/media/:mediaId` (`403` non-owner, `409` referenced, `200` unreferenced R2 + D1 delete) in `shared/cloudflareSocialApi.ts` and `rollbackUploadedR2Media()` in `src/services/vlogService.ts`; verified `tests/productionRepair14Scenarios.test.ts` (**15/15 PASS**).
  - **AppCreator24 External Wrapper Compatibility (`JE-025`)**: Added `isExternalAndroidWebViewWrapper()` and `external_wrapper_managed` status/classification across `adMobService.ts`, `AdBannerSlot.tsx`, `AdMobInterstitialModal.tsx`, `AdMobRewardedModal.tsx`, and `AdminAdMobAnalyticsPanel.tsx` so external Android WebView wrappers (without `window.AndroidAdMob`/Capacitor) never trigger duplicate SDK/AdSense init, competing overlays, blank reserved banner gaps, unearned rewards, or bogus `NO_FILL` telemetry. Direct sponsorships remain independent; Violet (`JoyEarnTradingView.tsx`) remains 100% ad-free.
  - **Car Racing Uniform Vehicle Dimensions (`JE-027`)**: Unified player and all 5 opponent cars onto shared `UNIFORM_VEHICLE_BASE_WIDTH = 160`, `UNIFORM_VEHICLE_BASE_HEIGHT = 76`, `UNIFORM_VEHICLE_COLLISION_WIDTH_NORM = 0.46`, `UNIFORM_VEHICLE_LENGTH_METERS = 10.5`, `computeUniformVehicleMetrics()`, and one single `drawUniformVehicle()` renderer in `src/racing/coastalCanvasRenderer.ts` with zero distance-based shrinking and synchronized collision boxes.
  - **Quiz Database Startup Preload Removal (`JE-028`)**: Extracted `src/utils/dailyQuizStatus.ts` and removed static `ALL_QUIZZES` imports from `src/utils/dailyRotation.ts` / `src/App.tsx`; removed `data-quizzes` (`536.3 kB` / `67.0 kB` gzip) from `dist/index.html` preloads (`TOTAL STARTUP JS: 2,092.3 kB / 600.3 kB gzip`, `13` chunks).

## 5. Pending Owner-Only Tasks
1. Supply **7 new, distinct production AdMob IDs** (see `ADMOB_NEW_CONFIG_TEMPLATE.md`) via `VITE_ADMOB_*` and `android-studio-project/local.properties` before building a release APK/AAB or enabling live production ads (and confirm whether `pub-6394573678638730` in `app-ads.txt` stays the same).
2. Provision real Cloudflare R2 bucket, D1 database, Queue, and Worker secrets, and apply D1 migrations `0001_cloudflare_initial.sql`, `0002_wallet_ledger_expansion.sql`, and `0003_withdrawals_and_reconciliation.sql` using `wrangler.cloudflare-bindings.example.jsonc` and `CLOUDFLARE_MIGRATION_GUIDE.md`.
3. Export legacy Firestore records and run `node scripts/migrate-firebase-to-d1.mjs --input <export-dir> --output migrations/seed_migrated.sql --reconcile-db <local.sqlite> --dry-run` (review counts & balance totals before applying remotely).
4. Deploy the verified production build to `https://joyearn.fatimakiduniya362.workers.dev` via authenticated `npx wrangler deploy`.
5. Build Android APK with Gradle on a machine with Android SDK/Gradle (note: AGP is currently `8.2.2` with `compileSdk 35`) and run physical Android device/emulator verification across `320×568`–`432×960` viewports (safe areas, soft keyboard, gallery uploads, wallet/withdrawals, push notifications, AdMob test vs release IDs, and Car Racing screenshots).
6. Migrate remaining secondary legacy Firestore modules if complete removal of `firebase/firestore` from the bundle is desired.
7. Initialize a Git repository if version-controlled commit history is desired.
