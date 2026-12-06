# JoyEarn — Google AdMob Configuration & Play Store Launch Guide

This guide explains how to configure real Google AdMob IDs, Google UMP consent, `app-ads.txt`, and Google Play Console compliance for **`com.joyearn.rewards.learning`**.

---

## 1. Debug vs. Release ID Separation

JoyEarn strictly separates Google test IDs from production AdMob IDs:
- **Debug builds (`assembleDebug` / `bundleDebug`)**: Automatically use official Google test IDs (`ca-app-pub-3940256099942544~...`) and `BuildConfig.IS_ADMOB_TEST_MODE = true`.
- **Release builds (`assembleRelease` / `bundleRelease`)**: Gradle's `taskGraph.whenReady` guard blocks compilation if any of the 7 production IDs are missing or contain `3940256099942544`.

---

## 2. Connecting Your 7 Existing `JOY EARN LEARNER` AdMob IDs (Do NOT Create Duplicates)

1. Open [Google AdMob Console](https://admob.google.com/) under publisher `pub-6394573678638730` -> **Apps > JOY EARN LEARNER**.
   - **App ID (`ADMOB_APP_ID`)**: Found under **Apps > JOY EARN LEARNER > App settings > App ID** (`ca-app-pub-6394573678638730~XXXXXXXXXX`). Do **not** use `ca-pub-6394573678638730` as an App ID.
   - **6 Ad Unit IDs**: Found under **Apps > JOY EARN LEARNER > Ad units** (`ca-app-pub-6394573678638730/YYYYYYYYYY` for Adaptive Banner, Native Advanced, Interstitial, Rewarded, Rewarded Interstitial, and App Open). Copy the existing active unit IDs — do **not** create duplicate units.
2. Copy `android-studio-project/local.properties.example` to `android-studio-project/local.properties` and set `sdk.dir=...` plus all 7 existing IDs:
   ```properties
   sdk.dir=/path/to/Android/Sdk

   ADMOB_APP_ID=ca-app-pub-6394573678638730~<YOUR_EXISTING_APP_ID>
   ADMOB_BANNER_UNIT_ID=ca-app-pub-6394573678638730/<YOUR_EXISTING_BANNER_UNIT_ID>
   ADMOB_NATIVE_UNIT_ID=ca-app-pub-6394573678638730/<YOUR_EXISTING_NATIVE_UNIT_ID>
   ADMOB_INTERSTITIAL_UNIT_ID=ca-app-pub-6394573678638730/<YOUR_EXISTING_INTERSTITIAL_UNIT_ID>
   ADMOB_REWARDED_UNIT_ID=ca-app-pub-6394573678638730/<YOUR_EXISTING_REWARDED_UNIT_ID>
   ADMOB_REWARDED_INTERSTITIAL_UNIT_ID=ca-app-pub-6394573678638730/<YOUR_EXISTING_REWARDED_INTERSTITIAL_UNIT_ID>
   ADMOB_APP_OPEN_UNIT_ID=ca-app-pub-6394573678638730/<YOUR_EXISTING_APP_OPEN_UNIT_ID>
   ```
3. Also copy `.env.example` to `.env` and paste the same 7 IDs into `VITE_ADMOB_APP_ID` through `VITE_ADMOB_APP_OPEN_UNIT_ID` (`android-studio-project/app/build.gradle` reads both `local.properties` and `.env`). Never commit `.env`, `local.properties`, or signing keystores to Git.

---

## 3. Optional Web Environment Variables (`.env`)

For web builds and Admin Telemetry diagnostics, copy `.env.example` to `.env`:
- `VITE_ADMOB_PUBLISHER_ID="ca-pub-6394573678638730"`
- `VITE_ADMOB_APP_ID` through `VITE_ADMOB_APP_OPEN_UNIT_ID`: Connects your 7 existing **JOY EARN LEARNER** IDs to web diagnostics and Gradle fallback lookup.
- `VITE_ADMOB_REPORTING_ENDPOINT`: Connects the Admin AdMob Analytics Panel (`AdminAdMobAnalyticsPanel.tsx`) to live Google AdMob Reporting API earnings. Without this endpoint, monthly earnings honestly display `$0.00` instead of fabricated estimates.
- `VITE_ADMOB_SSV_VERIFY_ENDPOINT`: Optional Server-Side Verification webhook for Rewarded callbacks.

---

## 4. Architecture Note: Embedded WebView Host

- `MainActivity.java` extends `JoyEarnWebViewActivity` (embedded WebView + Android Mobile Ads SDK host) with `AndroidAdMobBridge.java` (`window.AndroidAdMob`) and `JoyEarnAdsController.java`.
- UMP consent, `MobileAds.initialize`, `AppOpenAd` (`JoyEarnApplication`), Adaptive Banner, Native Advanced, Interstitial, Rewarded, and Rewarded Interstitial execute natively in Android with jittered retry backoff and cooldown protection.

---

## 5. Google UMP Consent & Privacy Options (GDPR / UK / US States)

1. `AndroidManifest.xml` sets `com.google.android.gms.ads.DELAY_APP_MEASUREMENT_INIT = true`.
2. `MainActivity.onCreate` invokes `JoyEarnAdsController.getInstance().gatherConsentAndInitialize(this, ...)`. `MobileAds.initialize` waits until `consentInformation.canRequestAds()` returns `true`.
3. In [AdMob Console -> Privacy & messaging](https://admob.google.com/), publish European regulations (GDPR) and US state regulations messages linked to your `ADMOB_APP_ID`.
4. Privacy options can be reopened via `AndroidAdMob.openPrivacyOptions()` or deep link `joyearn://privacy-options`.

---

## 6. Deploying `app-ads.txt` to Cloudflare Workers (`joyearn.fatimakiduniya362.workers.dev`)

Google AdMob requires an authorized seller file at the root of your developer website (`https://joyearn.fatimakiduniya362.workers.dev/app-ads.txt`):
1. Local `public/app-ads.txt` and `dist/app-ads.txt` already contain:
   ```text
   google.com, pub-6394573678638730, DIRECT, f08c47fec0942fa0
   ```
2. Deploy the rebuilt `dist/` directory (`wrangler.jsonc` targets worker `"name": "joyearn"` and `"assets": { "directory": "./dist" }`):
   ```bash
   npm run build
   npx wrangler login   # or export CLOUDFLARE_API_TOKEN=...
   npx wrangler deploy
   ```
3. Verify live output immediately after deployment:
   ```bash
   curl -i -sS https://joyearn.fatimakiduniya362.workers.dev/app-ads.txt
   ```
   Confirm it returns `HTTP 200`, `text/plain`, and `google.com, pub-6394573678638730, DIRECT, f08c47fec0942fa0` (not `pub-0000000000000000`).

---

## 7. Resolving "Limited Ad Serving", "Requires Review" & "Payment Setup: Incomplete"

Code changes alone **cannot** lift account-level AdMob restrictions. Complete all console items below:
- **Payment setup (AdMob Console > Payments)**: Add payee details, tax information, and payment method to clear `Payment setup: Incomplete`.
- **App Review & Google Play Link (`Apps > JOY EARN LEARNER > App settings`)**: Link exact Android package `com.joyearn.rewards.learning` to the published Google Play listing and set the Play Console developer website to `https://joyearn.fatimakiduniya362.workers.dev`.
- **Policy Center (`AdMob Console > Policy center`)**: Review any temporary invalid-traffic / new-app serving limit notice and avoid tapping real ads on personal devices (register test devices if debugging).
- **Play Console Declarations**: Declare `AD_ID` (`com.google.android.gms.permission.AD_ID`), Data Safety (Device ID / Advertising ID + Camera/Audio), **Yes, my app contains ads**, and strictly **0 cash / 0 withdrawable wallet points** from ads.
