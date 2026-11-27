# JoyEarn — Final AdMob Audit & Modification Report

**Package Name**: `com.joyearn.rewards.learning`  
**Version**: `1.2.1` (`versionCode 3`)  
**Audit Date**: 2026-11-24

---

## 1. Root Causes Identified During Audit

1. **Incomplete Release Guard in `android-studio-project/app/build.gradle`**:
   - Release validation previously checked 5 AdMob keys but omitted `ADMOB_APP_OPEN_UNIT_ID` and `ADMOB_REWARDED_INTERSTITIAL_UNIT_ID`, allowing empty App Open or Rewarded Interstitial IDs in release builds.
2. **Missing Native Telemetry & Retry Cancellation in `JoyEarnAdsController.java`**:
   - `onAdClicked()` was not wired across Banner, App Open, Interstitial, Rewarded, Rewarded Interstitial, or Native callbacks; `totalLoaded` and `totalClicks` were absent from `getDiagnosticsJson()`.
   - `scheduleBackoffRetry` posted untagged runnables, preventing `onNetworkAvailable` or `destroyAll` from cancelling stale backoff timers (`RETRY_TOKEN` added via `HandlerCompat.postDelayed`).
3. **AdMob Compensation Policy Violation & Misleading Copy (`LearnPage.tsx`, `LearnModal.tsx`)**:
   - `LearnPage.tsx` used `onEarnPoints(bonus || 50, ...)` where `0 || 50` evaluated to `50` withdrawable wallet points on rewarded ad completion, violating Google AdMob policy.
   - `LearnPage.tsx` and `LearnModal.tsx` still displayed `"Watch Video to Double Points (2x)"` UI text.
4. **Disconnected Game Ad Bridges (`blockBlastAdService.ts`, `cannonAdService.ts`, `messyRoomAdService.ts`)**:
   - `maybeShowGameInterstitial`, `maybeShowCannonInterstitial`, and `maybeShowMessyLevelInterstitial` never routed through `adMobManager.showNativeInterstitial`, and each file maintained volatile in-memory nonce `Set`s instead of persistent `adMobManager` nonce/telemetry tracking.
5. **Runtime Bugs in Web Ad Engine (`adMobService.ts`, `adsConfig.ts`)**:
   - `adsConfig.ts` used `Number(parsed.interstitialCooldownSeconds) || 90`, ignoring valid `0` values.
   - `adMobService.ts` checked `!navigator.onLine`, which misclassified environments with `navigator.onLine === undefined` (e.g., Node v22 or headless WebViews) as offline.
   - `syncNativeDiagnostics()` checked `parsed.lastError` instead of `parsed.lastErrorMessage || parsed.lastError`.

---

## 2. Files Modified & Verified

### Android Native (`android-studio-project/`)
- `android-studio-project/app/build.gradle`: Enforced non-empty, non-test validation on all 7 AdMob IDs in `gradle.taskGraph.whenReady`, and added `VITE_ADMOB_*` / root `.env` fallback reading after `local.properties` / `ADMOB_*` keys.
- `android-studio-project/app/src/main/java/com/joyearn/rewards/learning/JoyEarnAdsController.java`: Added `RETRY_TOKEN` timer cancellation, `totalLoaded` & `totalClicks` (`onAdClicked()` across all 6 formats), `isFormatReady()`, `destroyAll()`, and expanded `getDiagnosticsJson()`.
- `android-studio-project/app/src/main/java/com/joyearn/rewards/learning/AndroidAdMobBridge.java`: Added `@JavascriptInterface isFormatReady(String format)`.
- `android-studio-project/app/src/main/java/com/joyearn/rewards/learning/MainActivity.java`: Added `onNewIntent` deep-link handling and `onDestroy()` cleanup calling `JoyEarnAdsController.getInstance().destroyAll()`.

### Web Ad Engine, Wallet Security, Games & Components (`src/`)
- `src/services/adMobService.ts`: Added `loaded` & `clicks` analytics fields + `recordAdLoaded` / `recordAdClick`, `android_twa` device environment detection via TWA referrer/display-mode, switched all offline checks to `navigator.onLine === false` / `!== false`, and read `parsed.lastErrorMessage || parsed.lastError` in `syncNativeDiagnostics()`.
- `src/config/adsConfig.ts`: Fixed `Number.isFinite` handling so `interstitialCooldownSeconds: 0` is respected.
- `src/components/WalletModal.tsx` & `src/components/WalletPage.tsx`: Removed simulated 5s rewarded ad countdown and fake `handleSimulatePurchase` free point/Ad-Free grant bypass; wired WalletModal's optional rewarded perk card to `<AdMobRewardedModal />` (+1 Quiz Hint, 0 wallet points), added active withdrawal status guard (`Pending`/`Submitted`/`Under review`/`Verified`), and added Play Billing bridge check.
- `src/services/firestoreService.ts`: Replaced retired `/ 1000` points-to-USD fallback with `getConfiguredPointsPerDollar()` (`8,000–10,000` pts/$1) in withdrawal submission and admin rejection refund.
- `src/components/GalleryUploadModal.tsx`, `src/components/LudoGame.tsx`, `src/components/OfflineLearningPanel.tsx`, `src/services/vlogService.ts`: Standardized offline check to `navigator.onLine === false`.
- `src/services/blockBlastAdService.ts`, `src/services/cannonAdService.ts`, `src/services/messyRoomAdService.ts`: Routed interstitials & rewarded ads cleanly through `adMobManager` while preserving existing function signatures and state snapshots.
- `src/components/LearnPage.tsx` & `src/components/LearnModal.tsx`: Eliminated `bonus || 50` wallet points bug and converted rewarded buttons to policy-compliant `"Watch Ad for +1 Bonus Quiz Hint"` (`rewarded_interstitial`, `0` wallet points).
- `src/components/LuckyWheelModal.tsx`: Passed explicit `format="rewarded"` and `placement="lucky_wheel_extra_spin"` to `AdMobRewardedModal`.
- `src/components/AdminAdMobAnalyticsPanel.tsx`: Added `Loaded` & `Clicks` telemetry cards and per-format columns (`Req / Match / Load / Imp / Clicks / NO_FILL / Err / Rev`).

### Tests & Documentation
- `tests/adMobEngine.test.ts`: Expanded to 12 verification checks covering all 6 formats, TWA diagnostics, 3 game ad services, `AndroidAdMob` mock bridges, `rewarded_interstitial`, `loaded`/`clicks` counters, policy checks, and Android manifest/Gradle/Java structural assertions.
- `tests/walletGamesSecurity.test.ts`: Added automated verification tests for `paymentConfig`, `monthlyPoolService`, `pointsLedgerService`, `firestoreService`, source security/anti-fake assertions, and all 4 real game engines (`blockBlastEngine`, `cannonPhysicsEngine` with Matter.js, `messyRoomEngine`, `ludoEngine`).
- `README.md`, `ADMOB_CONFIGURATION_GUIDE.md`, `MODIFICATION_REPORT.md`: Updated/created with accurate instructions and audit traceability.

---

## 3. Environment Constraints & Unverified Steps

This Linux build container provides Node.js v22, TypeScript, Vite, Firebase deployment tools, and Python 3, **without** JDK (`java`/`javac`), Android SDK, Gradle runtime, `keytool`, or live AdMob console/Play Console credentials. Therefore:
- **Verified (`PASS`)**: `tests/adMobEngine.test.ts`, `tests/cameraBeautyVideo.test.ts`, `tests/walletGamesSecurity.test.ts`, `npm run build` (`tsc --noEmit && vite build`), `compile_applet`, `lint_applet`, `firestore.rules` active status, and complete source ZIP integrity (`testzip()`).
- **Blocked in Container (`BLOCKED`)**: Native Gradle `.aab`/`.apk` compilation, release keystore signing (`keytool`), real multi-device Android hardware/camera/WebView runtime testing, live AdMob Console fill rates, and live `app-ads.txt` crawling on the production domain.
