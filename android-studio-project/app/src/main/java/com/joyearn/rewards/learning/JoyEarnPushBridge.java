package com.joyearn.rewards.learning;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;

import org.json.JSONObject;

import java.lang.ref.WeakReference;

/**
 * Exposes window.AndroidPushBridge to the JoyEarn web app for deliberate notification opt-in,
 * FCM token retrieval, deep-link consumption, and opening system notification settings.
 * Never prompts for POST_NOTIFICATIONS on startup.
 */
public class JoyEarnPushBridge {

    public interface Host {
        void requestPostNotificationsPermission();
    }

    private static WeakReference<WebView> activeWebViewRef = new WeakReference<>(null);

    private final JoyEarnWebViewActivity activity;
    private final Host host;

    public JoyEarnPushBridge(@NonNull JoyEarnWebViewActivity activity, @NonNull WebView webView, @NonNull Host host) {
        this.activity = activity;
        this.host = host;
        activeWebViewRef = new WeakReference<>(webView);
        JoyEarnFirebaseMessagingService.ensureNotificationChannels(activity.getApplicationContext());
    }

    public static void notifyActiveWebViewTokenChanged(@NonNull String token) {
        WebView wv = activeWebViewRef.get();
        if (wv == null) return;
        String js = "if (typeof window.__joyearnOnNativeFcmToken === 'function') { window.__joyearnOnNativeFcmToken("
            + JSONObject.quote(token) + "); }";
        wv.post(() -> wv.evaluateJavascript(js, null));
    }

    @JavascriptInterface
    public String getPermissionStatus() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            boolean granted = ContextCompat.checkSelfPermission(activity, Manifest.permission.POST_NOTIFICATIONS)
                == PackageManager.PERMISSION_GRANTED;
            return granted ? "granted" : "default";
        }
        return "granted";
    }

    @JavascriptInterface
    public void requestPermission() {
        activity.runOnUiThread(host::requestPostNotificationsPermission);
    }

    @JavascriptInterface
    @Nullable
    public String getFcmToken() {
        return JoyEarnFirebaseMessagingService.getSavedFcmToken(activity.getApplicationContext());
    }

    @JavascriptInterface
    @Nullable
    public String consumePendingDeepLink() {
        return JoyEarnFirebaseMessagingService.consumePendingDeepLink(activity.getApplicationContext());
    }

    @JavascriptInterface
    public boolean openNotificationSettings() {
        activity.runOnUiThread(() -> {
            try {
                Intent intent;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                        .putExtra(Settings.EXTRA_APP_PACKAGE, activity.getPackageName());
                } else {
                    intent = new Intent(
                        Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.fromParts("package", activity.getPackageName(), null)
                    );
                }
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(intent);
            } catch (Exception ignored) {
            }
        });
        return true;
    }
}
