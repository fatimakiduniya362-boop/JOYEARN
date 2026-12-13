# 🚀 JoyEarn Google Play Store Production Release Guide (.AAB)

**Package Name:** `com.joyearn.rewards.learning`  
**Version Code:** `3`  
**Version Name:** `1.2.1`  
**Target SDK:** `34` (Android 14)  
**Min SDK:** `21` (Android 5.0 Lollipop)  
**Architecture:** Full 64-bit & 32-bit universal support (via Google Play Dynamic Feature & Asset Delivery)  
**Output Bundle Path:** `android-studio-project/app/build/outputs/bundle/release/app-release.aab`  
**Live Production URL:** `https://joyearn.fatimakiduniya362.workers.dev`  

---

## 🛠️ Option 1: Compile Signed Release `.aab` via Android Studio / Gradle (Recommended)

1. Open `android-studio-project/` in **Android Studio** with JDK 17 and Android SDK 34.
2. Run `npm run build && npm run build:android-assets` so `android-studio-project/app/src/main/assets/www/` has the latest offline/fallback bundle.
3. Configure your Play Store upload keystore in `android-studio-project/local.properties` or use **Build → Generate Signed Bundle / APK**.
4. Production host: `https://joyearn.fatimakiduniya362.workers.dev` (public Cloudflare Worker, no AI Studio preview gateway).

---

## 🛠️ Option 2: Build with Bubblewrap CLI (Automated Script)

If you prefer building from your terminal with Google's official Bubblewrap CLI:

```bash
# 1. Ensure you are in the project root
chmod +x android-release/generate-aab.sh

# 2. Run the build script
./android-release/generate-aab.sh
```

Or manually:
```bash
npm install -g @bubblewrap/cli
cd android-release
bubblewrap build --manifest=twa-manifest.json
```

Output file: `android-release/app-release-bundle.aab`

---

## 📲 Step 3: Google Play Console Upload (Step-by-Step)

### A. Internal Testing Track (Recommended First Step)
1. Log in to [Google Play Console](https://play.google.com/console).
2. Select your app: **JoyEarn: Global Rewards & Learning**.
3. In the left navigation, go to **Testing → Internal testing**.
4. Click **Create new release** (top right).
5. Drag and drop `app-release-bundle.aab`.
6. Enter Release Name: `1.2.0 (Build 2)`.
7. Enter Release Notes (English):
   ```
   • Initial global release of JoyEarn
   • Family-friendly educational quizzes and videos
   • Policy-compliant virtual JoyPoints (no monetary value)
   • Sticky high-contrast policy disclosures
   • Edge-to-edge immersive full-screen mode
   • Enhanced tactile haptic feedback
   ```
8. Click **Save** → **Review Release** → **Start rollout to Internal testing**.
9. Add your tester email to install and test directly on your Android phone.

---

### B. Production Release Track (Publish to the World)
1. In the Play Console left menu, go to **Release → Production**.
2. Click **Create new release**.
3. Select `app-release-bundle.aab` (or add from internal testing library).
4. Review the declaration:
   - **Content Rating:** Everyone (PEGI 3 / ESRB Everyone)
   - **Target Audience:** Families & General Audience
   - **Deceptive Behavior / Virtual Currency Policy:** JoyPoints are in-app virtual entertainment currency with no cash redemption.
   - **Financial Features Declaration:** Select "No financial or cash withdrawal features".
   - **Data Safety:** Zero sensitive data sold; standard TLS encryption.
5. Click **Save** → **Review Release** → **Start rollout to Production**.

---

## 🌐 Countries & Distribution Settings
- In Play Console, go to **Production → Countries/regions**.
- Ensure **"All 177+ countries and regions"** are enabled for global reach.
