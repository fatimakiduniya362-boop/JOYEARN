# JoyEarn — Staged Production AdMob Configuration (`pub-9417570083314502`)

> **STATUS: STAGED ONLY — NOT APPLIED OR DEPLOYED**
> Existing `app-ads.txt`, `public/app-ads.txt`, `worker.ts`, `shared/adPlatformValidation.ts`, `android-studio-project/app/build.gradle`, and `.env.example` have **NOT** been overwritten pending owner confirmation of:
> 1. All 8 exact AdMob unit IDs and their formats
> 2. Live Google Play package ID (`joyearn.learner.app` vs `com.joyearn.rewards.learning`) & production signing certificate SHA-1/SHA-256
> 3. Google Play Store Developer Website URL (to verify `app-ads.txt` domain association)

## 1. Confirmed AdMob Identity (Owner Dashboard)
- **App Name**: `JOY EARN LEARNER`
- **Google Play Package**: `joyearn.learner.app`
- **AdMob App ID**: `ca-app-pub-9417570083314502~5466787236`
- **Publisher ID**: `pub-9417570083314502`
- **Active Ad Units Reported**: `8` (IDs not yet supplied)
- **Account / App Status**: `Requires review` / `Limited ad serving`

## 2. Staged `app-ads.txt` (Do NOT Deploy Until Developer Website Verified)
See staged file: `app-ads.pub-9417570083314502.pending.txt`
```text
# JoyEarn Authorized Sellers for Apps (app-ads.txt)
# Publisher ID: pub-9417570083314502
google.com, pub-9417570083314502, DIRECT, f08c47fec0942fa0
```

## 3. Staged Web / Vite `.env` Template (Zero Invented IDs)
```env
VITE_ADMOB_PUBLISHER_ID="ca-pub-9417570083314502"
VITE_ADMOB_APP_ID="ca-app-pub-9417570083314502~5466787236"
VITE_ADMOB_BANNER_UNIT_ID=""                 # Paste exact Unit ID (format: Banner)
VITE_ADMOB_NATIVE_UNIT_ID=""                 # Paste exact Unit ID (format: Native Advanced)
VITE_ADMOB_INTERSTITIAL_UNIT_ID=""           # Paste exact Unit ID (format: Interstitial)
VITE_ADMOB_REWARDED_UNIT_ID=""               # Paste exact Unit ID (format: Rewarded)
VITE_ADMOB_REWARDED_INTERSTITIAL_UNIT_ID=""  # Paste exact Unit ID (format: Rewarded Interstitial)
VITE_ADMOB_APP_OPEN_UNIT_ID=""               # Paste exact Unit ID (format: App Open)
# Additional slots if among the 8 active units (confirm format & placement before wiring):
# UNIT_7_ID=""                               # Format & placement pending
# UNIT_8_ID=""                               # Format & placement pending
```

## 4. Staged Android `android-studio-project/local.properties` Template
```properties
ADMOB_APP_ID=ca-app-pub-9417570083314502~5466787236
ADMOB_BANNER_UNIT_ID=
ADMOB_NATIVE_UNIT_ID=
ADMOB_INTERSTITIAL_UNIT_ID=
ADMOB_REWARDED_UNIT_ID=
ADMOB_REWARDED_INTERSTITIAL_UNIT_ID=
ADMOB_APP_OPEN_UNIT_ID=
```
> Note: `android-studio-project/app/build.gradle` currently sets `applicationId "com.joyearn.rewards.learning"` and blocks release builds unless all 6 distinct production unit IDs are supplied. Do **not** rename `applicationId` until the published Play Store package and signing keystore are verified.

## 5. Files Requiring Coordinated Update After Owner Approval
- `app-ads.txt` & `public/app-ads.txt`
- `worker.ts` (fallback `app-ads.txt` responses on lines 793 & 817)
- `shared/adPlatformValidation.ts` (`CANONICAL_ADMOB_DASHBOARD_INFO`, `PRODUCTION_ADMOB_IDS`)
- `src/services/adMobService.ts` (`JOYEARN_ADMOB_PUBLISHER_ID`, `normalizeAdMobPublisherId`, `checkAppAdsTxtStatus`)
- `src/services/advertiserPortalService.ts` (diagnostic text lines 1414 & 1465)
- `src/components/AdminAdMobAnalyticsPanel.tsx` (status notice line 755)
- `android-studio-project/app/build.gradle` (`canonicalMainAdmobAppId` — plus `applicationId` ONLY if `joyearn.learner.app` is confirmed)
- `.env.example` & local `.env` / `local.properties`
- Rebuild stale `android-studio-project/app/src/main/assets/www/` (currently contains legacy `pub-6394573678638730` unit IDs)
- Update test assertions in `tests/admobCleanReplacementAndPerf.test.ts`, `tests/adMobOptimizationDiagnostics.test.ts`, `tests/adMobSSV.test.ts`, `tests/launch403Repair.test.ts`, `tests/socialAdvertisingPlatform.test.ts`, `tests/ultimateProductionRepair.test.ts`
