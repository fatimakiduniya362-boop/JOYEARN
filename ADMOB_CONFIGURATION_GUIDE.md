# JoyEarn — Google AdMob Configuration & Play Store Launch Guide

This guide explains how to configure real Google AdMob IDs, Google UMP consent, `app-ads.txt`, and Google Play Console compliance for **`com.joyearn.rewards.learning`**.

---

## 1. Debug vs. Release ID Separation

JoyEarn strictly separates Google test IDs from production AdMob IDs:
- **Debug builds (`assembleDebug` / `bundleDebug`)**: Automatically use official Google test IDs (`ca-app-pub-3940256099942544~...`) and `BuildConfig.IS_ADMOB_TEST_MODE = true`.
- **Release builds (`assembleRelease` / `bundleRelease`)**: Gradle's `taskGraph.whenReady` guard blocks compilation if any of the 7 production IDs are missing or contain `3940256099942544`.

---

## 2. Step-by-Step Native Android Setup (`local.properties`)

1. Copy `android-studio-project/local.properties.example` to `android-studio-project/local.properties`.
2. Add your Android SDK path (`sdk.dir=...`) and your 7 real AdMob IDs from the [Google AdMob Console](https://admob.google.com/):
   ```properties
   sdk.dir=/path/to/Android/Sdk

   ADMOB_APP_ID=ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY
   ADMOB_BANNER_UNIT_ID=ca-app-pub-XXXXXXXXXXXXXXXX/1111111111
   ADMOB_INTERSTITIAL_UNIT_ID=ca-app-pub-XXXXXXXXXXXXXXXX/2222222222
   ADMOB_REWARDED_UNIT_ID=ca-app-pub-XXXXXXXXXXXXXXXX/3333333333
   ADMOB_NATIVE_UNIT_ID=ca-app-pub-XXXXXXXXXXXXXXXX/4444444444
   ADMOB_APP_OPEN_UNIT_ID=ca-app-pub-XXXXXXXXXXXXXXXX/5555555555
   ADMOB_REWARDED_INTERSTITIAL_UNIT_ID=ca-app-pub-XXXXXXXXXXXXXXXX/6666666666
   ```
3. Never commit `local.properties` or signing keystores to Git.

---

## 3. Optional Web Environment Variables (`.env`)

For web previews or an optional server-side AdMob Reporting API proxy, copy `.env.example` to `.env`:
- `VITE_ADMOB_APP_ID` through `VITE_ADMOB_NATIVE_UNIT_ID`: Used for telemetry diagnostics on web.
- `VITE_ADMOB_PUBLISHER_ID`: Enables real `<ins class="adsbygoogle">` AdSense slots on the web domain (`AdBannerSlot.tsx` / `AdMobBanner.tsx`).
- `VITE_ADMOB_REPORTING_ENDPOINT`: Connects the Admin AdMob Analytics Panel (`AdminAdMobAnalyticsPanel.tsx`) to live Google AdMob Reporting API earnings. Without this endpoint, monthly earnings honestly display `$0.00` instead of fabricated estimates.

---

## 4. Architecture Note: TWA vs. Embedded WebView

- `MainActivity.java` extends Android Browser Helper's `LauncherActivity` (Trusted Web Activity) loading `https://ais-pre-yu4imjtkrbbrtd3hcg63dd-498458785197.asia-east1.run.app`.
  - In TWA mode, native UMP consent, `MobileAds.initialize`, `AppOpenAd` (`JoyEarnApplication`), and `JoyEarnAdsController` preloading/network recovery execute natively in Android.
- `AndroidAdMobBridge.java` provides `@JavascriptInterface` (`window.AndroidAdMob`) for embedded `WebView` or Capacitor shells so web games and modals (`BlockBlast`, `CannonBlast`, `MessyRoom`, `LearnPage`, `LearnModal`, `LuckyWheelModal`) directly trigger native `InterstitialAd`, `RewardedAd`, and `RewardedInterstitialAd` and sync real telemetry.

---

## 5. Google UMP Consent & Privacy Options (GDPR / UK / US States)

1. `AndroidManifest.xml` sets `com.google.android.gms.ads.DELAY_APP_MEASUREMENT_INIT = true`.
2. `MainActivity.onCreate` invokes `JoyEarnAdsController.getInstance().gatherConsentAndInitialize(this, ...)`. `MobileAds.initialize` is blocked until `consentInformation.canRequestAds()` returns `true`.
3. In the [AdMob Console -> Privacy & messaging](https://admob.google.com/), publish your European regulations (GDPR) and US state regulations messages linked to your `ADMOB_APP_ID`.
4. To expose privacy choices inside your app, invoke `AndroidAdMob.openPrivacyOptions()` (WebView) or launch deep link `https://privacy-options` handled in `MainActivity`.

---

## 6. Publishing `app-ads.txt`

Google AdMob requires an authorized seller file at the root of your developer website (`https://<your-domain>/app-ads.txt`):
1. Create `public/app-ads.txt` containing the exact line from AdMob Console (**Apps > View all apps > app-ads.txt**):
   ```text
   google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
   ```
2. Verify that `https://<your-domain>/app-ads.txt` returns HTTP `200` (`text/plain`).
3. Admin Analytics includes a live `/app-ads.txt` check (`adMobManager.checkAppAdsTxtStatus()`).

---

## 7. Google Play Console Declarations Checklist

- **Advertising ID (`AD_ID`)**: Declared in `AndroidManifest.xml` (`com.google.android.gms.permission.AD_ID`). In Play Console **App content > Advertising ID**, answer **Yes** and select **Advertising or marketing** + **Analytics**.
- **Data Safety Form**: Disclose Device ID / Advertising ID (Google Mobile Ads SDK & UMP), diagnostic crash/ad telemetry, and Camera/Audio (user-initiated local CameraX + MediaPipe).
- **Ads Declaration**: Declare **Yes, my app contains ads**.
- **Compensation Policy Guard**: Never reward withdrawable cash or cash-convertible wallet points for viewing ads. Rewarded and Rewarded Interstitial placements in JoyEarn grant strictly non-cash in-app perks (`+1 Bonus Quiz Hint`, `+1 Extra Ball`, `+1 Space Rescue`, etc.) with `walletPointsDelta == 0`.
