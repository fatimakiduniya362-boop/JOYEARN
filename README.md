# JoyEarn — Production Source & AdMob Monetization Suite

**Android Package ID**: `com.joyearn.rewards.learning`  
**Version**: `1.2.1` (`versionCode 3`)  
**Target SDK**: Android 14 (API 34) | **Min SDK**: Android 5.0 (API 21)

This repository contains the complete source code for **JoyEarn**, including the React/Vite/Firebase web application, native Android Studio Gradle project (`android-studio-project/`), Google AdMob 6-format Smart Ads Engine + Google UMP consent, CameraX + MediaPipe Beauty & Video system, 3 HTML5/Matter.js games, educational quiz modules, and Firestore security rules.

---

## Key Capabilities Preserved & Audited

- **Authentication & Wallet**: Firebase Auth, Google Sign-In, streak tracking, points wallet, and withdrawal ledger (`src/services/firestoreService.ts`, `firestore.rules`).
- **Google AdMob 6-Format Smart Ads Engine**:
  - **Banner** (Adaptive Anchored Banner)
  - **Native** (Native Advanced card with `admob_native_card.xml` + `Ad` attribution badge)
  - **Interstitial** (90s cooldown, natural transitions, never during active camera capture, games, or wallet/checkout)
  - **Rewarded** (Opt-in non-cash in-app perks only, SSV nonce + replay protection)
  - **Rewarded Interstitial** (Opt-in quiz bonus hint / transition perks)
  - **App Open** (Cold-start / foreground resume via `JoyEarnApplication` + `ProcessLifecycleOwner`)
- **Policy Compliance**: Zero withdrawable wallet points or cash granted for watching ads (`walletPointsDelta == 0`, enforced in UI, JS services, Java controller, and `firestore.rules`).
- **CameraX + AI Beauty & Video Hub**: Native `NativeCameraActivity` + MediaPipe FaceLandmarker (`public/mediapipe/`), video recording, trimming, and gallery upload.
- **Educational Games & Quiz Hub**: Block Blast, Cannon Blast (Matter.js), Messy Room Hidden Object, Lucky Wheel, Scratch Card, and Multi-Subject Quiz (`LearnModal` & `LearnPage`).

---

## Quick Start (Web App)

### Prerequisites
- Node.js v18+ (tested with v22)
- npm

### Install & Run
```bash
npm install
npm run dev       # Starts Vite dev server on http://localhost:3000
```

### Build & Test
```bash
npm run build                        # TypeScript type-check + Vite production build -> dist/
npx tsx tests/adMobEngine.test.ts    # AdMob engine, bridges, policy & Android config tests
npx tsx tests/cameraBeautyVideo.test.ts  # CameraX, MediaPipe & video workflow tests
```

---

## Android Studio Build & Play Store Release

See **`ADMOB_CONFIGURATION_GUIDE.md`** for AdMob ID configuration and **`android-studio-project/BUILD_GUIDE.md`** for keystore signing and Play Console deployment.

1. Sync compiled web assets if modified:
   ```bash
   npm run build
   cp -r dist/* android-studio-project/app/src/main/assets/www/
   ```
2. Configure your 7 real production AdMob IDs in `android-studio-project/local.properties` (copied from `local.properties.example`). Release Gradle tasks refuse to build with empty or Google test IDs (`3940256099942544`).
3. Open `android-studio-project/` in **Android Studio** and build via **Build > Generate Signed Bundle / APK... > Android App Bundle (.aab)**, or run:
   ```bash
   cd android-studio-project
   ./gradlew :app:bundleRelease
   ```

---

## Key Files & Guides

| File | Purpose |
| :--- | :--- |
| `ADMOB_CONFIGURATION_GUIDE.md` | Complete guide to live AdMob IDs, UMP consent, `app-ads.txt`, and Play Console Data Safety |
| `MODIFICATION_REPORT.md` | Line-by-line audit & repair log covering all Android, Web, Game, and Firestore changes |
| `android-studio-project/BUILD_GUIDE.md` | Step-by-step JDK/Android Studio/keystore signing and `bundletool` testing guide |
| `firestore.rules` | Firebase security rules enforcing `ad_reward_verifications` zero-cash invariants |
| `.env.example` | Optional Vite environment variables for Web AdSense & AdMob Reporting API |
