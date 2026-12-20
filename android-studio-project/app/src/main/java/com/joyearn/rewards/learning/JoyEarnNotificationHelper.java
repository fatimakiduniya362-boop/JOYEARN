package com.joyearn.rewards.learning;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;

import org.json.JSONObject;

import java.util.Map;

/**
 * Firebase-free notification channel, token, deep-link, and local notification helper.
 * Supports provider-agnostic push delivery backed by Cloudflare Workers + Queues.
 */
public final class JoyEarnNotificationHelper {

    public static final String PREFS_PUSH = "joyearn_push_prefs";
    public static final String KEY_PUSH_TOKEN = "push_subscription_token";
    public static final String KEY_PENDING_DEEP_LINK = "pending_deep_link_json";

    public static final String CHANNEL_SOCIAL = "joyearn_social";
    public static final String CHANNEL_ANNOUNCEMENTS = "joyearn_announcements";
    public static final String CHANNEL_SECURITY = "joyearn_security";

    public static final String EXTRA_DEEP_LINK_JSON = "joyearn_push_deep_link";

    private JoyEarnNotificationHelper() {}

    public static void ensureNotificationChannels(@NonNull Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;

        NotificationChannel social = new NotificationChannel(
            CHANNEL_SOCIAL,
            "Social Activity",
            NotificationManager.IMPORTANCE_DEFAULT
        );
        social.setDescription("New posts, likes, comments, replies, and mentions");

        NotificationChannel announcements = new NotificationChannel(
            CHANNEL_ANNOUNCEMENTS,
            "Official Announcements",
            NotificationManager.IMPORTANCE_HIGH
        );
        announcements.setDescription("Official JoyEarn updates and announcements");

        NotificationChannel security = new NotificationChannel(
            CHANNEL_SECURITY,
            "Security Notices",
            NotificationManager.IMPORTANCE_HIGH
        );
        security.setDescription("Important account and security alerts");

        manager.createNotificationChannel(social);
        manager.createNotificationChannel(announcements);
        manager.createNotificationChannel(security);
    }

    @Nullable
    public static String getSavedPushToken(@NonNull Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_PUSH, Context.MODE_PRIVATE);
        return prefs.getString(KEY_PUSH_TOKEN, null);
    }

    public static void savePushToken(@NonNull Context context, @Nullable String token) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_PUSH, Context.MODE_PRIVATE);
        if (token == null || token.isEmpty()) {
            prefs.edit().remove(KEY_PUSH_TOKEN).apply();
        } else {
            prefs.edit().putString(KEY_PUSH_TOKEN, token).apply();
        }
    }

    public static void savePendingDeepLink(@NonNull Context context, @NonNull String json) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_PUSH, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY_PENDING_DEEP_LINK, json).apply();
    }

    @Nullable
    public static String consumePendingDeepLink(@NonNull Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_PUSH, Context.MODE_PRIVATE);
        String raw = prefs.getString(KEY_PENDING_DEEP_LINK, null);
        if (raw != null) {
            prefs.edit().remove(KEY_PENDING_DEEP_LINK).apply();
        }
        return raw;
    }

    public static void showNotification(
        @NonNull Context context,
        @NonNull String title,
        @NonNull String body,
        @NonNull String type,
        @NonNull Map<String, String> data
    ) {
        ensureNotificationChannels(context);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
                return;
            }
        }

        String channelId = CHANNEL_SOCIAL;
        int priority = NotificationCompat.PRIORITY_DEFAULT;
        if ("security".equals(type) || "safety".equals(type) || "appeal".equals(type)) {
            channelId = CHANNEL_SECURITY;
            priority = NotificationCompat.PRIORITY_HIGH;
        } else if ("announcement".equals(type) || "platform_update".equals(type)) {
            channelId = CHANNEL_ANNOUNCEMENTS;
            priority = NotificationCompat.PRIORITY_HIGH;
        }

        Intent launchIntent = new Intent(context, JoyEarnWebViewActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        launchIntent.putExtra(EXTRA_DEEP_LINK_JSON, buildDeepLinkJson(data));

        int notifId = (int) (System.currentTimeMillis() & 0x7fffffff);
        int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            pendingFlags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent pendingIntent = PendingIntent.getActivity(context, notifId, launchIntent, pendingFlags);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(priority)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent);

        try {
            NotificationManagerCompat.from(context).notify(notifId, builder.build());
        } catch (SecurityException ignored) {
        }
    }

    @NonNull
    public static String buildDeepLinkJson(@NonNull Map<String, String> data) {
        JSONObject obj = new JSONObject();
        try {
            copyIfPresent(obj, data, "notificationId");
            copyIfPresent(obj, data, "type");
            copyIfPresent(obj, data, "targetType");
            copyIfPresent(obj, data, "targetId");
            copyIfPresent(obj, data, "postId");
            copyIfPresent(obj, data, "commentId");
        } catch (Exception ignored) {
        }
        return obj.toString();
    }

    private static void copyIfPresent(@NonNull JSONObject obj, @NonNull Map<String, String> data, @NonNull String key) throws Exception {
        String val = data.get(key);
        if (val != null && !val.isEmpty()) {
            obj.put(key, val);
        }
    }
}
