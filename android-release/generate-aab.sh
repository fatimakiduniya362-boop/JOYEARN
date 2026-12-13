#!/usr/bin/env bash
set -euo pipefail

echo "===================================================="
echo "JoyEarn Signed Android Release Builder (.AAB + .APK)"
echo "===================================================="

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID_DIR="${ROOT_DIR}/android-studio-project"
LOCAL_PROPS="${ANDROID_DIR}/local.properties"

if [ ! -f "${LOCAL_PROPS}" ]; then
  echo "ERROR: Missing ${LOCAL_PROPS}."
  echo "Copy android-studio-project/local.properties.example to android-studio-project/local.properties,"
  echo "set sdk.dir, production AdMob IDs, and point RELEASE_STORE_FILE to your EXISTING Play Store upload keystore."
  exit 1
fi

if ! grep -Eq '^(RELEASE_STORE_FILE|KEYSTORE_FILE)=' "${LOCAL_PROPS}" && [ -z "${RELEASE_STORE_FILE:-}" ]; then
  echo "ERROR: RELEASE_STORE_FILE is not configured. Never generate a replacement signing key for a live Play Store app."
  exit 1
fi

if ! command -v gradle >/dev/null 2>&1; then
  echo "ERROR: Gradle CLI is not installed in this environment. Open android-studio-project/ in Android Studio (JDK 17 + SDK 34) and run Build > Generate Signed Bundle / APK."
  exit 1
fi

cd "${ROOT_DIR}"
npm run build
npm run build:android-assets

cd "${ANDROID_DIR}"
gradle :app:bundleRelease :app:assembleRelease "$@"

echo "===================================================="
echo "Build outputs:"
echo "  AAB: ${ANDROID_DIR}/app/build/outputs/bundle/release/app-release.aab"
echo "  APK: ${ANDROID_DIR}/app/build/outputs/apk/release/app-release.apk"
echo "===================================================="
