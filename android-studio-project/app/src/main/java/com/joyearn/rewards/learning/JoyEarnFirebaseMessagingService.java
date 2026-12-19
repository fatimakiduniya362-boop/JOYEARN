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

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import org.json.JSONObject;

import java.util.Map;

/**
 * Handles Firebase Cloud Messaging (FCM) token creation/refresh and push notification display.
 * - Creates distinct Android notification channels (social, announcements, security) on API 26+.
 * - Respects Android 13+ POST_NOTIFICATIONS runtime permission (never prompts on startup).
 * - Attaches deep-link extras so tapping a notification opens the exact post, announcement, or screen.
 */
public class JoyEarnFirebaseMessagingService extends FirebaseMessagingService {

    public static final String PREFS_PUSH = "joyearn_push_prefs";
    public static final String KEY_FCM_TOKEN = "fcm_token";
    public static final String KEY_PENDING_DEEP_LINK = "pending_deep_link_json";

    public static final String CHANNEL_SOCIAL = "joyearn_social";
    public static final String CHANNEL_ANNOUNCEMENTS = "joyearn_announcements";
    public static final String CHANNEL_SECURITY = "joyearn_security";

    public static final String EXTRA_DEEP_LINK_JSON = "joyearn_push_deep_link";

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
    public static String getSavedFcmToken(@NonNull Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_PUSH, MODE_PRIVATE);
        return prefs.getString(KEY_FCM_TOKEN, null);
    }

    public static void savePendingDeepLink(@NonNull Context context, @NonNull String json) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_PUSH, MODE_PRIVATE);
        prefs.edit().putString(KEY_PENDING_DEEP_LINK, json).apply();
    }

    @Nullable
    public static String consumePendingDeepLink(@NonNull Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_PUSH, MODE_PRIVATE);
        String raw = prefs.getString(KEY_PENDING_DEEP_LINK, null);
        if (raw != null) {
            prefs.edit().remove(KEY_PENDING_DEEP_LINK).apply();
        }
        return raw;
    }

    @Override
    public void onNewToken(@NonNull String token) {
        super.onNewToken(token);
        SharedPreferences prefs = getSharedPreferences(PREFS_PUSH, MODE_PRIVATE);
        prefs.edit().putString(KEY_FCM_TOKEN, token).apply();
        JoyEarnPushBridge.notifyActiveWebViewTokenChanged(token);
    }

    @Override
    public void onMessageReceived(@NonNull RemoteMessage remoteMessage) {
        super.onMessageReceived(remoteMessage);
        ensureNotificationChannels(this);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
                return;
            }
        }

        Map<String, String> data = remoteMessage.getData();
        RemoteMessage.Notification notif = remoteMessage.getNotification();

        String title = (notif != null && notif.getTitle() != null && !notif.getTitle().isEmpty())
            ? notif.getTitle()
            : data.getOrDefault("title", "JoyEarn");
        String body = (notif != null && notif.getBody() != null && !notif.getBody().isEmpty())
            ? notif.getBody()
            : data.getOrDefault("body", "You have a new update on JoyEarn.");
        String type = data.getOrDefault("type", "new_post");

        String channelId = CHANNEL_SOCIAL;
        int priority = NotificationCompat.PRIORITY_DEFAULT;
        if ("security".equals(type) || "safety".equals(type) || "appeal".equals(type)) {
            channelId = CHANNEL_SECURITY;
            priority = NotificationCompat.PRIORITY_HIGH;
        } else if ("announcement".equals(type) || "platform_update".equals(type)) {
            channelId = CHANNEL_ANNOUNCEMENTS;
            priority = NotificationCompat.PRIORITY_HIGH;
        }

        String deepLinkJson = buildDeepLinkJson(data);

        Intent launchIntent = new Intent(this, JoyEarnWebViewActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        launchIntent.putExtra(EXTRA_DEEP_LINK_JSON, deepLinkJson);

        int notifId = (int) (System.currentTimeMillis() & 0x7fffffff);
        int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            pendingFlags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent pendingIntent = PendingIntent.getActivity(this, notifId, launchIntent, pendingFlags);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, channelId)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(priority)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent);

        try {
            NotificationManagerCompat.from(this).notify(notifId, builder.build());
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
