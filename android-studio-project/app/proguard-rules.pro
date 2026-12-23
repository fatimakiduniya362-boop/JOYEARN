# ProGuard / R8 Rules for JoyEarn (Production Release)
-keepattributes *Annotation*, Signature, InnerClasses, EnclosingMethod
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Preserve TWA and Android Browser Helper
-keep class com.google.androidbrowserhelper.** { *; }
-dontwarn com.google.androidbrowserhelper.**
-keep class androidx.browser.customtabs.** { *; }
-dontwarn androidx.browser.customtabs.**

# Preserve Google Mobile Ads SDK (AdMob), mediation adapters & User Messaging Platform (UMP)
-keep class com.google.android.gms.ads.** { *; }
-keep class com.google.ads.** { *; }
-keep class com.google.ads.mediation.** { *; }
-keep class com.google.android.ump.** { *; }
-dontwarn com.google.android.gms.ads.**
-dontwarn com.google.android.ump.**

# Preserve JoyEarn BuildConfig, Application, Activities, native Ad/UMP controller, CameraX & WebView bridges
-keep class com.joyearn.rewards.learning.BuildConfig { *; }
-keep class com.joyearn.rewards.learning.JoyEarnApplication { *; }
-keep class com.joyearn.rewards.learning.MainActivity { *; }
-keep class com.joyearn.rewards.learning.JoyEarnWebViewActivity { *; }
-keep class com.joyearn.rewards.learning.JoyEarnWebViewActivity$* { *; }
-keep class com.joyearn.rewards.learning.JoyEarnWebViewActivity$AndroidGoogleAuthBridge { *; }
-keep class com.joyearn.rewards.learning.JoyEarnAdsController { *; }
-keep class com.joyearn.rewards.learning.JoyEarnAdsController$* { *; }
-keep class com.joyearn.rewards.learning.AndroidAdMobBridge { *; }
-keep class com.joyearn.rewards.learning.NativeCameraActivity { *; }
-keep class com.joyearn.rewards.learning.JoyEarnWebChromeClient { *; }
-keep class com.joyearn.rewards.learning.JoyEarnWebChromeClient$* { *; }
-keep class com.joyearn.rewards.learning.JoyEarnPushBridge { *; }
-keep class com.joyearn.rewards.learning.JoyEarnNotificationHelper { *; }
-keep class com.joyearn.rewards.learning.JoyEarnCredentialAuthHelper { *; }
-keep class com.joyearn.rewards.learning.JoyEarnCredentialAuthHelper$* { *; }

# Preserve Jetpack Credential Manager & Google Identity Services for native Google Sign-In
-keep class androidx.credentials.** { *; }
-dontwarn androidx.credentials.**
-keep class com.google.android.libraries.identity.googleid.** { *; }
-dontwarn com.google.android.libraries.identity.googleid.**

# Preserve CameraX & Camera2 implementation classes under R8
-keep class androidx.camera.** { *; }
-dontwarn androidx.camera.**

# Preserve ML Kit Face Detection (100% on-device)
-keep class com.google.mlkit.vision.face.** { *; }
-keep class com.google.mlkit.vision.common.** { *; }
-dontwarn com.google.mlkit.**
-dontwarn com.google.android.gms.internal.mlkit_vision_face.**
