package com.joyearn.rewards.learning;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.ClipData;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.browser.customtabs.CustomTabsIntent;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Embedded WebView host shell for JoyEarn with complete AdMob lifecycle integration:
 * - Exposes window.AndroidAdMob for Rewarded, Rewarded Interstitial, Interstitial, App Open,
 *   Banner visibility, Ad Inspector, and Native Ad metadata.
 * - Renders anchored Adaptive Banner in a separate bottom container (never overlapping WebView UI).
 * - Uses JoyEarnWebChromeClient to keep Camera capture strictly separated from Gallery uploads.
 * - Routes external OAuth URLs (accounts.google.com) to Chrome Custom Tabs so OAuth never hits WebView blocks.
 */
public class JoyEarnWebViewActivity extends AppCompatActivity implements JoyEarnWebChromeClient.FileChooserHost {

    protected static final String APP_ORIGIN =
        "https://joyearn.fatimakiduniya362.workers.dev";
    private static final String APP_HOST = "joyearn.fatimakiduniya362.workers.dev";
    private static final String BUNDLED_FALLBACK_URL =
        "https://appassets.androidplatform.net/index.html";
    private static final long STARTUP_WATCHDOG_TIMEOUT_MS = 15000L;

    protected WebView webView;
    protected FrameLayout bannerContainer;
    protected FrameLayout nativeAdContainer;
    private boolean fallbackLoaded = false;
    private boolean appShellLoaded = false;
    private boolean adsInitTriggered = false;
    private boolean mainFrameHttpError = false;
    private boolean customTabAuthLaunched = false;
    private boolean credentialManagerAuthInFlight = false;
    private boolean deliveringNativeGoogleAuth = false;
    private volatile String currentMainFrameUrl = APP_ORIGIN;
    private final JoyEarnCredentialAuthHelper credentialAuthHelper = new JoyEarnCredentialAuthHelper();
    @Nullable
    private String pendingNativeGoogleAuthPayloadJson = null;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    @Nullable
    private Runnable startupWatchdogRunnable;

    private static final String NATIVE_MEDIA_HOST = "appassets.androidplatform.net";
    private static final String NATIVE_MEDIA_PATH_PREFIX = "/__joyearn_native__/";
    private static final AtomicInteger NATIVE_MEDIA_SEQ = new AtomicInteger(1);

    private static final class CapturedMediaEntry {
        final Uri uri;
        final String mimeType;

        CapturedMediaEntry(@NonNull Uri uri, @NonNull String mimeType) {
            this.uri = uri;
            this.mimeType = mimeType;
        }
    }

    private final Map<String, CapturedMediaEntry> capturedMediaRegistry = new ConcurrentHashMap<>();

    private static final long MAX_GALLERY_CACHE_BYTES = 105L * 1024L * 1024L;
    private static final long GALLERY_CACHE_TTL_MS = 2L * 60L * 60L * 1000L;
    private final ExecutorService galleryPickerExecutor = Executors.newSingleThreadExecutor();

    @Nullable
    private ValueCallback<Uri[]> pendingFileCallback;
    @Nullable
    private Uri pendingCameraOutputUri;
    @Nullable
    private PermissionRequest pendingPermissionRequest;
    @Nullable
    protected Uri lastCapturedNativeMediaUri;

    private void resolvePendingFileCallback(@Nullable Uri[] results) {
        ValueCallback<Uri[]> callback = pendingFileCallback;
        pendingFileCallback = null;
        pendingCameraOutputUri = null;
        if (callback == null) {
            return;
        }
        try {
            callback.onReceiveValue(results);
        } catch (Exception ignored) {
        }
    }

    private void cleanupOldGalleryPicks(@NonNull File picksDir) {
        try {
            File[] existing = picksDir.listFiles();
            if (existing == null) return;
            long cutoff = System.currentTimeMillis() - GALLERY_CACHE_TTL_MS;
            for (File f : existing) {
                if (f != null && f.isFile() && f.lastModified() < cutoff) {
                    //noinspection ResultOfMethodCallIgnored
                    f.delete();
                }
            }
        } catch (Exception ignored) {
        }
    }

    @NonNull
    private String resolveGalleryPickExtension(@NonNull Uri uri) {
        String mimeType = null;
        try {
            mimeType = getContentResolver().getType(uri);
        } catch (Exception ignored) {
        }
        if (mimeType != null && !mimeType.trim().isEmpty()) {
            String ext = MimeTypeMap.getSingleton().getExtensionFromMimeType(mimeType.toLowerCase(Locale.US));
            if (ext != null && !ext.trim().isEmpty()) {
                if ("jpeg".equalsIgnoreCase(ext)) return ".jpg";
                if ("qt".equalsIgnoreCase(ext)) return ".mov";
                return "." + ext.toLowerCase(Locale.US);
            }
        }
        String displayName = null;
        try (Cursor cursor = getContentResolver().query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (idx >= 0) {
                    displayName = cursor.getString(idx);
                }
            }
        } catch (Exception ignored) {
        }
        if (displayName != null) {
            int dot = displayName.lastIndexOf('.');
            if (dot >= 0 && dot < displayName.length() - 1) {
                String ext = displayName.substring(dot + 1).toLowerCase(Locale.US).replaceAll("[^a-z0-9]", "");
                if (ext.matches("jpg|jpeg|png|webp|gif|heic|heif|mp4|mov|m4v|webm|3gp|mkv|mp3|m4a|wav|ogg|aac")) {
                    return "." + ("jpeg".equals(ext) ? "jpg" : ext);
                }
            }
        }
        return "";
    }

    @NonNull
    private Uri persistSingleGalleryUri(@NonNull Uri rawUri, @NonNull File picksDir) {
        String ownAuthority = getPackageName() + ".fileprovider";
        if ("file".equalsIgnoreCase(rawUri.getScheme()) || ownAuthority.equals(rawUri.getAuthority())) {
            return rawUri;
        }
        try {
            getContentResolver().takePersistableUriPermission(rawUri, Intent.FLAG_GRANT_READ_URI_PERMISSION);
        } catch (Exception ignored) {
        }
        String ext = resolveGalleryPickExtension(rawUri);
        File target = null;
        long total = 0L;
        try (InputStream in = getContentResolver().openInputStream(rawUri)) {
            if (in == null) {
                return rawUri;
            }
            if (!picksDir.exists()) {
                //noinspection ResultOfMethodCallIgnored
                picksDir.mkdirs();
            }
            target = File.createTempFile("joyearn_pick_", ext.isEmpty() ? ".bin" : ext, picksDir);
            try (OutputStream out = new FileOutputStream(target)) {
                byte[] buffer = new byte[64 * 1024];
                int read;
                while ((read = in.read(buffer)) != -1) {
                    total += read;
                    if (total > MAX_GALLERY_CACHE_BYTES) {
                        //noinspection ResultOfMethodCallIgnored
                        target.delete();
                        return rawUri;
                    }
                    out.write(buffer, 0, read);
                }
                out.flush();
            }
            if (total <= 0L) {
                //noinspection ResultOfMethodCallIgnored
                target.delete();
                return rawUri;
            }
            return FileProvider.getUriForFile(this, ownAuthority, target);
        } catch (Exception ignored) {
            if (target != null && target.exists()) {
                //noinspection ResultOfMethodCallIgnored
                target.delete();
            }
            return rawUri;
        }
    }

    private void deliverPersistedGalleryUris(@NonNull List<Uri> rawUris) {
        galleryPickerExecutor.execute(() -> {
            File picksDir = new File(getCacheDir(), "gallery_picks");
            cleanupOldGalleryPicks(picksDir);
            List<Uri> resolved = new ArrayList<>(rawUris.size());
            for (Uri uri : rawUris) {
                resolved.add(persistSingleGalleryUri(uri, picksDir));
            }
            final Uri[] finalArray = resolved.isEmpty() ? null : resolved.toArray(new Uri[0]);
            mainHandler.post(() -> resolvePendingFileCallback(finalArray));
        });
    }

    private final ActivityResultLauncher<Intent> fileChooserLauncher =
        registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
            if (pendingFileCallback == null) return;
            Uri cameraFallback = pendingCameraOutputUri;
            if (result.getResultCode() != RESULT_OK) {
                resolvePendingFileCallback(null);
                return;
            }

            Intent data = result.getData();
            Set<Uri> uniqueUris = new LinkedHashSet<>();
            if (data != null && data.getClipData() != null && data.getClipData().getItemCount() > 0) {
                ClipData clip = data.getClipData();
                int count = Math.min(clip.getItemCount(), 10);
                for (int i = 0; i < count; i++) {
                    Uri u = clip.getItemAt(i).getUri();
                    if (u != null) uniqueUris.add(u);
                }
            }
            if (uniqueUris.isEmpty() && data != null && data.getData() != null) {
                uniqueUris.add(data.getData());
            }
            if (uniqueUris.isEmpty() && cameraFallback != null) {
                uniqueUris.add(cameraFallback);
            }
            if (uniqueUris.isEmpty()) {
                resolvePendingFileCallback(null);
                return;
            }

            List<Uri> collected = new ArrayList<>(uniqueUris);
            if (cameraFallback != null && collected.size() == 1 && cameraFallback.equals(collected.get(0))) {
                resolvePendingFileCallback(collected.toArray(new Uri[0]));
            } else {
                deliverPersistedGalleryUris(collected);
            }
        });

    private final ActivityResultLauncher<String> postNotificationPermissionLauncher =
        registerForActivityResult(new ActivityResultContracts.RequestPermission(), granted -> {
            String status = Boolean.TRUE.equals(granted) ? "granted" : "denied";
            if (webView != null && !isFinishing() && !isDestroyed()) {
                String js = "if (typeof window.__joyearnOnPushPermissionResult === 'function') { window.__joyearnOnPushPermissionResult("
                    + JSONObject.quote(status) + "); }";
                webView.post(() -> {
                    if (webView != null && !isFinishing() && !isDestroyed()) {
                        webView.evaluateJavascript(js, null);
                    }
                });
            }
        });

    private void requestPostNotificationsPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                == PackageManager.PERMISSION_GRANTED) {
                deliverPushPermissionResult("granted");
                return;
            }
            postNotificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS);
        } else {
            deliverPushPermissionResult("granted");
        }
    }

    private void deliverPushPermissionResult(@NonNull String status) {
        if (webView == null || isFinishing() || isDestroyed()) return;
        String js = "if (typeof window.__joyearnOnPushPermissionResult === 'function') { window.__joyearnOnPushPermissionResult("
            + JSONObject.quote(status) + "); }";
        webView.post(() -> {
            if (webView != null && !isFinishing() && !isDestroyed()) {
                webView.evaluateJavascript(js, null);
            }
        });
    }

    private void handlePushDeepLinkIntent(@Nullable Intent intent) {
        if (intent == null) return;
        String deepLinkJson = intent.getStringExtra(JoyEarnNotificationHelper.EXTRA_DEEP_LINK_JSON);
        if (deepLinkJson == null || deepLinkJson.isEmpty()) return;
        intent.removeExtra(JoyEarnNotificationHelper.EXTRA_DEEP_LINK_JSON);
        JoyEarnNotificationHelper.savePendingDeepLink(getApplicationContext(), deepLinkJson);
        if (appShellLoaded && webView != null && !isFinishing() && !isDestroyed()) {
            String js = "if (typeof window.__joyearnOnPushDeepLink === 'function') { window.__joyearnOnPushDeepLink("
                + JSONObject.quote(deepLinkJson) + "); }";
            webView.post(() -> {
                if (webView != null && !isFinishing() && !isDestroyed()) {
                    webView.evaluateJavascript(js, null);
                }
            });
        }
    }

    private final ActivityResultLauncher<Intent> nativeCameraLauncher =
        registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
            if (result.getResultCode() != RESULT_OK || result.getData() == null) {
                return;
            }
            Intent data = result.getData();
            Uri mediaUri = data.getData();
            if (mediaUri == null) {
                String raw = data.getStringExtra(NativeCameraActivity.EXTRA_RESULT_URI);
                if (raw != null && !raw.isEmpty()) {
                    mediaUri = Uri.parse(raw);
                }
            }
            if (mediaUri == null) {
                return;
            }
            lastCapturedNativeMediaUri = mediaUri;
            String mimeType = data.getStringExtra(NativeCameraActivity.EXTRA_MIME_TYPE);
            if (mimeType == null || mimeType.isEmpty()) {
                String resolved = getContentResolver().getType(mediaUri);
                mimeType = (resolved != null && !resolved.isEmpty()) ? resolved : "video/mp4";
            }
            String token = "cap_" + System.currentTimeMillis() + "_" + NATIVE_MEDIA_SEQ.getAndIncrement();
            capturedMediaRegistry.put(token, new CapturedMediaEntry(mediaUri, mimeType));
            String webMediaUrl = "https://" + NATIVE_MEDIA_HOST + NATIVE_MEDIA_PATH_PREFIX + token;
            deliverNativeMediaToWeb(webMediaUrl, mimeType);
        });

    private static final String PREFS_CAMERA_PERM = "joyearn_camera_perm_prefs";
    private static final String KEY_CAM_REQUESTED = "camera_perm_requested";
    private static final String KEY_CAM_PERM_BLOCKED = "camera_perm_blocked";
    private static final String KEY_MIC_REQUESTED = "mic_perm_requested";
    private static final String KEY_MIC_PERM_BLOCKED = "mic_perm_blocked";
    private static final String LEGACY_KEY_CAM_REQUESTED = "camera_requested_before";
    private static final String LEGACY_KEY_CAM_PERM_BLOCKED = "camera_permanently_blocked";

    private String computeCameraPermissionStatus() {
        boolean hasCamera = ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
            == PackageManager.PERMISSION_GRANTED;
        SharedPreferences prefs = getSharedPreferences(PREFS_CAMERA_PERM, MODE_PRIVATE);
        if (hasCamera) {
            if (prefs.getBoolean(KEY_CAM_PERM_BLOCKED, false) || prefs.getBoolean(LEGACY_KEY_CAM_PERM_BLOCKED, false)) {
                prefs.edit()
                    .putBoolean(KEY_CAM_REQUESTED, true)
                    .putBoolean(KEY_CAM_PERM_BLOCKED, false)
                    .putBoolean(LEGACY_KEY_CAM_PERM_BLOCKED, false)
                    .apply();
            }
            return "granted";
        }
        boolean blockedFlag = prefs.getBoolean(KEY_CAM_PERM_BLOCKED, false)
            || prefs.getBoolean(LEGACY_KEY_CAM_PERM_BLOCKED, false);
        if (blockedFlag) {
            return "permanently_blocked";
        }
        boolean requestedBefore = prefs.getBoolean(KEY_CAM_REQUESTED, false)
            || prefs.getBoolean(LEGACY_KEY_CAM_REQUESTED, false);
        if (requestedBefore) {
            if (!ActivityCompat.shouldShowRequestPermissionRationale(this, Manifest.permission.CAMERA)) {
                prefs.edit()
                    .putBoolean(KEY_CAM_PERM_BLOCKED, true)
                    .putBoolean(LEGACY_KEY_CAM_PERM_BLOCKED, true)
                    .apply();
                return "permanently_blocked";
            }
            return "denied";
        }
        return "not_requested";
    }

    private String computeMicPermissionStatus() {
        boolean hasMic = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
            == PackageManager.PERMISSION_GRANTED;
        SharedPreferences prefs = getSharedPreferences(PREFS_CAMERA_PERM, MODE_PRIVATE);
        if (hasMic) {
            if (prefs.getBoolean(KEY_MIC_PERM_BLOCKED, false)) {
                prefs.edit()
                    .putBoolean(KEY_MIC_REQUESTED, true)
                    .putBoolean(KEY_MIC_PERM_BLOCKED, false)
                    .apply();
            }
            return "granted";
        }
        if (prefs.getBoolean(KEY_MIC_PERM_BLOCKED, false)) {
            return "permanently_blocked";
        }
        if (prefs.getBoolean(KEY_MIC_REQUESTED, false)) {
            if (!ActivityCompat.shouldShowRequestPermissionRationale(this, Manifest.permission.RECORD_AUDIO)) {
                prefs.edit().putBoolean(KEY_MIC_PERM_BLOCKED, true).apply();
                return "permanently_blocked";
            }
            return "denied";
        }
        return "not_requested";
    }

    private void notifyWebCameraPermissionState() {
        if (webView == null || isFinishing() || isDestroyed()) return;
        String camStatus = computeCameraPermissionStatus();
        String micStatus = computeMicPermissionStatus();
        String js = "if (typeof window.__joyearnOnNativePermissionChange === 'function') { window.__joyearnOnNativePermissionChange("
            + JSONObject.quote(camStatus) + ", " + JSONObject.quote(micStatus) + "); }";
        webView.post(() -> {
            if (webView != null && !isFinishing() && !isDestroyed()) {
                webView.evaluateJavascript(js, null);
            }
        });
    }

    private final ActivityResultLauncher<String[]> permissionLauncher =
        registerForActivityResult(new ActivityResultContracts.RequestMultiplePermissions(), grantMap -> {
            SharedPreferences prefs = getSharedPreferences(PREFS_CAMERA_PERM, MODE_PRIVATE);
            SharedPreferences.Editor editor = prefs.edit();

            if (grantMap.containsKey(Manifest.permission.CAMERA)) {
                boolean hasCameraNow = Boolean.TRUE.equals(grantMap.get(Manifest.permission.CAMERA))
                    || ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
                if (hasCameraNow) {
                    editor.putBoolean(KEY_CAM_REQUESTED, true)
                        .putBoolean(KEY_CAM_PERM_BLOCKED, false)
                        .putBoolean(LEGACY_KEY_CAM_REQUESTED, true)
                        .putBoolean(LEGACY_KEY_CAM_PERM_BLOCKED, false);
                } else {
                    boolean blocked = !ActivityCompat.shouldShowRequestPermissionRationale(
                        this,
                        Manifest.permission.CAMERA
                    );
                    editor.putBoolean(KEY_CAM_REQUESTED, true)
                        .putBoolean(KEY_CAM_PERM_BLOCKED, blocked)
                        .putBoolean(LEGACY_KEY_CAM_REQUESTED, true)
                        .putBoolean(LEGACY_KEY_CAM_PERM_BLOCKED, blocked);
                }
            }

            if (grantMap.containsKey(Manifest.permission.RECORD_AUDIO)) {
                boolean hasMicNow = Boolean.TRUE.equals(grantMap.get(Manifest.permission.RECORD_AUDIO))
                    || ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                if (hasMicNow) {
                    editor.putBoolean(KEY_MIC_REQUESTED, true)
                        .putBoolean(KEY_MIC_PERM_BLOCKED, false);
                } else {
                    boolean micBlocked = !ActivityCompat.shouldShowRequestPermissionRationale(
                        this,
                        Manifest.permission.RECORD_AUDIO
                    );
                    editor.putBoolean(KEY_MIC_REQUESTED, true)
                        .putBoolean(KEY_MIC_PERM_BLOCKED, micBlocked);
                }
            }
            editor.apply();

            PermissionRequest req = pendingPermissionRequest;
            pendingPermissionRequest = null;
            if (req != null) {
                String[] granted = resolveGrantedWebResources(req, grantMap);
                if (granted.length > 0) {
                    req.grant(granted);
                } else {
                    req.deny();
                }
            }
            notifyWebCameraPermissionState();
        });

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_joyearn_webview);

        webView = findViewById(R.id.joyearn_webview);
        bannerContainer = findViewById(R.id.banner_ad_container);
        nativeAdContainer = findViewById(R.id.native_ad_container);

        JoyEarnAdsController.getInstance().registerBannerHost(this, bannerContainer);
        JoyEarnAdsController.getInstance().registerNativeHost(this, nativeAdContainer);
        JoyEarnAdsController.getInstance().onLaunchActivityCreated(this);

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setSupportMultipleWindows(false);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(true);
        }

        NativeCameraJsBridge cameraBridge = new NativeCameraJsBridge();
        webView.addJavascriptInterface(new AndroidAdMobBridge(this, webView), "AndroidAdMob");
        webView.addJavascriptInterface(new AndroidGoogleAuthBridge(), "AndroidGoogleAuth");
        webView.addJavascriptInterface(cameraBridge, "AndroidCameraBridge");
        webView.addJavascriptInterface(cameraBridge, "JoyEarnNativeCamera");
        webView.addJavascriptInterface(
            new JoyEarnPushBridge(this, webView, this::requestPostNotificationsPermission),
            "AndroidPushBridge"
        );
        webView.setWebChromeClient(new JoyEarnWebChromeClient(this, this));
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri == null) return false;
                String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";
                if ("joyearn".equals(scheme)) {
                    handleDeepLinkUri(uri);
                    return true;
                }
                if ("javascript".equals(scheme) || "data".equals(scheme) || "vbscript".equals(scheme)) {
                    return true;
                }
                if ("file".equals(scheme)) {
                    return false;
                }
                String host = uri.getHost() != null ? uri.getHost().toLowerCase() : "";
                if (isAllowedInAppWebViewHost(host)) {
                    return false;
                }
                if (request.isForMainFrame() && !appShellLoaded && isBlockedOrRestrictedLaunchHost(host)) {
                    loadBundledFallback();
                    return true;
                }
                if (!"https".equals(scheme) && !"http".equals(scheme)) {
                    return true;
                }
                try {
                    CustomTabsIntent customTabsIntent = new CustomTabsIntent.Builder().build();
                    customTabsIntent.launchUrl(JoyEarnWebViewActivity.this, uri);
                    return true;
                } catch (Exception ignored) {
                    return true;
                }
            }

            @Nullable
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri != null && NATIVE_MEDIA_HOST.equalsIgnoreCase(uri.getHost())) {
                    String path = uri.getPath() != null ? uri.getPath() : "/";
                    if (path.startsWith(NATIVE_MEDIA_PATH_PREFIX)) {
                        String token = path.substring(NATIVE_MEDIA_PATH_PREFIX.length());
                        CapturedMediaEntry entry = capturedMediaRegistry.get(token);
                        if (entry != null) {
                            try {
                                InputStream is = getContentResolver().openInputStream(entry.uri);
                                if (is != null) {
                                    Map<String, String> headers = new HashMap<>();
                                    headers.put("Access-Control-Allow-Origin", "*");
                                    headers.put("Cache-Control", "no-store");
                                    return new WebResourceResponse(
                                        entry.mimeType,
                                        "binary",
                                        200,
                                        "OK",
                                        headers,
                                        is
                                    );
                                }
                            } catch (Exception ignored) {
                            }
                        }
                    } else {
                        String cleanRel = path.startsWith("/") ? path.substring(1) : path;
                        if (cleanRel.isEmpty()) {
                            cleanRel = "index.html";
                        }
                        if (cleanRel.startsWith("www/")) {
                            cleanRel = cleanRel.substring(4);
                        }
                        if (cleanRel.contains("..") || cleanRel.contains("\\")) {
                            return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", null, null);
                        }
                        try {
                            InputStream is = getAssets().open("www/" + cleanRel);
                            Map<String, String> headers = new HashMap<>();
                            headers.put("Access-Control-Allow-Origin", "*");
                            return new WebResourceResponse(
                                guessAssetMimeType(cleanRel),
                                "UTF-8",
                                200,
                                "OK",
                                headers,
                                is
                            );
                        } catch (Exception ignored) {
                            if (!cleanRel.contains(".")) {
                                try {
                                    InputStream indexIs = getAssets().open("www/index.html");
                                    Map<String, String> headers = new HashMap<>();
                                    headers.put("Access-Control-Allow-Origin", "*");
                                    return new WebResourceResponse("text/html", "UTF-8", 200, "OK", headers, indexIs);
                                } catch (Exception ignoredFallback) {
                                }
                            }
                        }
                    }
                }
                if (uri != null && "file".equalsIgnoreCase(uri.getScheme())) {
                    String path = uri.getPath();
                    if (path != null && !path.startsWith("/android_asset/")) {
                        String cleanRel = path.startsWith("/") ? path.substring(1) : path;
                        if (!cleanRel.contains("..") && !cleanRel.contains("\\")) {
                            try {
                                InputStream is = getAssets().open("www/" + cleanRel);
                                return new WebResourceResponse(guessAssetMimeType(cleanRel), "UTF-8", is);
                            } catch (Exception ignored) {
                            }
                        }
                    }
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                mainFrameHttpError = false;
                if (url != null && !url.isEmpty()) {
                    currentMainFrameUrl = url;
                }
                if (url != null && url.startsWith("https://" + NATIVE_MEDIA_HOST)) {
                    cancelStartupWatchdog();
                }
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                if (url == null || isFinishing() || isDestroyed()) {
                    return;
                }
                currentMainFrameUrl = url;
                if (url.startsWith("https://" + NATIVE_MEDIA_HOST)) {
                    appShellLoaded = true;
                    cancelStartupWatchdog();
                    deliverPendingGoogleAuthToWeb();
                    return;
                }
                if (mainFrameHttpError) {
                    loadBundledFallback();
                    return;
                }
                try {
                    CookieManager.getInstance().flush();
                } catch (Exception ignored) {
                }
                view.evaluateJavascript(
                    "(function(){var t=document.title||'';var b=(document.body&&document.body.innerText)||'';var r=!!document.getElementById('root');var blocked=/403\\.\\s*That's an error|do not have access to this document/i.test(t+' '+b);return JSON.stringify({hasRoot:r,blocked:blocked});})()",
                    value -> {
                        if (isFinishing() || isDestroyed()) return;
                        boolean isBlocked = value != null && (value.contains("\\\"blocked\\\":true") || value.contains("\\\"hasRoot\\\":false"));
                        if (isBlocked) {
                            loadBundledFallback();
                        } else {
                            appShellLoaded = true;
                            cancelStartupWatchdog();
                            deliverPendingGoogleAuthToWeb();
                            scheduleDeferredAdsInit(400L);
                        }
                    }
                );
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request != null && request.isForMainFrame()) {
                    mainFrameHttpError = true;
                    if (!fallbackLoaded) {
                        loadBundledFallback();
                    }
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
                super.onReceivedHttpError(view, request, errorResponse);
                if (request != null
                    && request.isForMainFrame()
                    && errorResponse != null
                    && errorResponse.getStatusCode() >= 400) {
                    mainFrameHttpError = true;
                    if (!fallbackLoaded) {
                        loadBundledFallback();
                    }
                }
            }
        });

        // Defer UMP consent + AdMob init so ads never compete with initial WebView rendering
        scheduleDeferredAdsInit(3000L);

        handlePushDeepLinkIntent(getIntent());
        Uri data = getIntent() != null ? getIntent().getData() : null;
        if (data != null && "joyearn".equalsIgnoreCase(data.getScheme())) {
            handleDeepLinkUri(data);
            loadInitialLaunchUrl(getInitialAppUrl());
        } else {
            loadInitialLaunchUrl(sanitizeLaunchUrlForApp(data));
        }

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (webView != null && webView.canGoBack()) {
                    webView.goBack();
                    return;
                }
                setEnabled(false);
                getOnBackPressedDispatcher().onBackPressed();
            }
        });
    }

    private void scheduleDeferredAdsInit(long delayMs) {
        if (adsInitTriggered || isFinishing() || isDestroyed()) return;
        mainHandler.postDelayed(() -> {
            if (adsInitTriggered || isFinishing() || isDestroyed()) return;
            adsInitTriggered = true;
            JoyEarnAdsController.getInstance().gatherConsentAndInitialize(this, (canRequestAds, errorMessage) -> {
                if (canRequestAds && !isFinishing() && !isDestroyed()) {
                    JoyEarnAdsController.getInstance().preloadAllFormats(getApplicationContext());
                    attachBannerWhenContainerReady();
                }
            });
        }, delayMs);
    }

    private void loadInitialLaunchUrl(@NonNull String launchUrl) {
        if (!JoyEarnAdsController.getInstance().isNetworkAvailable(getApplicationContext())) {
            loadBundledFallback();
            return;
        }
        scheduleStartupWatchdog();
        webView.loadUrl(launchUrl);
    }

    private void scheduleStartupWatchdog() {
        cancelStartupWatchdog();
        startupWatchdogRunnable = () -> {
            if (!appShellLoaded && !fallbackLoaded && !isFinishing() && !isDestroyed() && webView != null) {
                loadBundledFallback();
            }
        };
        mainHandler.postDelayed(startupWatchdogRunnable, STARTUP_WATCHDOG_TIMEOUT_MS);
    }

    private void cancelStartupWatchdog() {
        if (startupWatchdogRunnable != null) {
            mainHandler.removeCallbacks(startupWatchdogRunnable);
            startupWatchdogRunnable = null;
        }
    }

    protected void loadBundledFallback() {
        cancelStartupWatchdog();
        if (fallbackLoaded || webView == null || isFinishing() || isDestroyed()) {
            return;
        }
        fallbackLoaded = true;
        mainHandler.post(() -> {
            if (webView != null && !isFinishing() && !isDestroyed()) {
                webView.loadUrl(BUNDLED_FALLBACK_URL);
            }
        });
    }

    @NonNull
    public static String sanitizeLaunchUrlForApp(@Nullable Uri data) {
        if (data == null) {
            return APP_ORIGIN;
        }
        String scheme = data.getScheme();
        String host = data.getHost();
        if ("https".equalsIgnoreCase(scheme) && host != null && APP_HOST.equalsIgnoreCase(host.trim())) {
            String path = data.getEncodedPath();
            if (path != null && path.startsWith("/api/")) {
                return APP_ORIGIN;
            }
            String oauthFlag = data.getQueryParameter("joyearn_oauth");
            if (oauthFlag != null && !oauthFlag.isEmpty()) {
                return APP_ORIGIN;
            }
            return data.toString();
        }
        return APP_ORIGIN;
    }

    private static boolean isAllowedInAppWebViewHost(@NonNull String host) {
        if (host.isEmpty()) return false;
        return APP_HOST.equals(host)
            || host.endsWith(".workers.dev")
            || host.endsWith(".pages.dev")
            || host.endsWith(".web.app")
            || host.endsWith(".firebaseapp.com")
            || NATIVE_MEDIA_HOST.equals(host)
            || host.equals("localhost")
            || host.equals("127.0.0.1");
    }

    private static boolean isBlockedOrRestrictedLaunchHost(@NonNull String host) {
        if (host.isEmpty()) return false;
        return host.endsWith(".run.app")
            || host.equals("drive.google.com")
            || host.equals("docs.google.com")
            || host.equals("accounts.google.com");
    }

    protected String getInitialAppUrl() {
        return APP_ORIGIN;
    }

    private static String guessAssetMimeType(String path) {
        String lower = path.toLowerCase();
        if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "application/javascript";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".webmanifest")) return "application/manifest+json";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".ico")) return "image/x-icon";
        if (lower.endsWith(".woff2")) return "font/woff2";
        if (lower.endsWith(".woff")) return "font/woff";
        if (lower.endsWith(".ttf")) return "font/ttf";
        if (lower.endsWith(".mp4")) return "video/mp4";
        if (lower.endsWith(".webm")) return "video/webm";
        if (lower.endsWith(".mp3")) return "audio/mpeg";
        if (lower.endsWith(".wasm")) return "application/wasm";
        if (lower.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }

    protected void attachBannerWhenContainerReady() {
        if (bannerContainer == null || isFinishing() || isDestroyed()) {
            return;
        }
        bannerContainer.post(() -> {
            if (!isFinishing() && !isDestroyed() && JoyEarnAdsController.getInstance().canRequestAds()) {
                JoyEarnAdsController.getInstance().attachAdaptiveBannerAd(JoyEarnWebViewActivity.this, bannerContainer);
            }
        });
    }

    protected void handleDeepLinkUri(@Nullable Uri data) {
        if (data == null) return;
        String host = data.getHost();
        if ("camera".equalsIgnoreCase(host)) {
            openNativeCamera("video", "user");
        } else if ("auth".equalsIgnoreCase(host)) {
            handleNativeGoogleAuthCallback(data);
        } else if ("privacy-options".equalsIgnoreCase(host)) {
            JoyEarnAdsController.getInstance().showPrivacyOptionsForm(this);
        } else if ("ad-inspector".equalsIgnoreCase(host)) {
            JoyEarnAdsController.getInstance().openAdInspector(this, (opened, err) -> {});
        }
    }

    private void handleNativeGoogleAuthCallback(@NonNull Uri data) {
        customTabAuthLaunched = false;
        Map<String, String> params = new HashMap<>();
        for (String key : data.getQueryParameterNames()) {
            String val = data.getQueryParameter(key);
            if (key != null && val != null) {
                params.put(key, val);
            }
        }
        String fragment = data.getEncodedFragment();
        if (fragment != null && !fragment.isEmpty()) {
            String[] pairs = fragment.split("&");
            for (String pair : pairs) {
                int eqIdx = pair.indexOf('=');
                if (eqIdx > 0) {
                    String rawK = pair.substring(0, eqIdx);
                    String rawV = pair.substring(eqIdx + 1);
                    String k = Uri.decode(rawK.replace('+', ' '));
                    String v = Uri.decode(rawV.replace('+', ' '));
                    if (k != null && !k.isEmpty()) {
                        params.put(k, v != null ? v : "");
                    }
                }
            }
        }

        try {
            JSONObject payload = new JSONObject();
            if (params.containsKey("idToken")) {
                payload.put("idToken", params.get("idToken"));
            }
            if (params.containsKey("accessToken")) {
                payload.put("accessToken", params.get("accessToken"));
            }
            if (params.containsKey("error")) {
                payload.put("error", params.get("error"));
            }
            if (params.containsKey("errorCode")) {
                payload.put("errorCode", params.get("errorCode"));
            }
            String cancelledParam = params.get("cancelled");
            if ("1".equals(cancelledParam) || "true".equalsIgnoreCase(cancelledParam)) {
                payload.put("cancelled", true);
            }
            pendingNativeGoogleAuthPayloadJson = payload.toString();
            deliveringNativeGoogleAuth = false;
            deliverPendingGoogleAuthToWeb();
        } catch (Exception ignored) {
        }
    }

    private boolean isTrustedAuthOrigin(@Nullable String rawUrl) {
        if (rawUrl == null || rawUrl.trim().isEmpty()) {
            return false;
        }
        try {
            Uri uri = Uri.parse(rawUrl.trim());
            String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase(Locale.US) : "";
            String host = uri.getHost() != null ? uri.getHost().toLowerCase(Locale.US) : "";
            if (host.isEmpty()) {
                return false;
            }
            if ("https".equals(scheme)) {
                return APP_HOST.equals(host)
                    || NATIVE_MEDIA_HOST.equals(host)
                    || "localhost".equals(host)
                    || "127.0.0.1".equals(host);
            }
            if ("http".equals(scheme)) {
                return "localhost".equals(host) || "127.0.0.1".equals(host);
            }
        } catch (Exception ignored) {
        }
        return false;
    }

    private void deliverPendingGoogleAuthToWeb() {
        final String payload = pendingNativeGoogleAuthPayloadJson;
        if (payload == null || deliveringNativeGoogleAuth || webView == null || isFinishing() || isDestroyed()) {
            return;
        }
        deliveringNativeGoogleAuth = true;
        webView.post(() -> {
            if (webView == null || isFinishing() || isDestroyed()) {
                deliveringNativeGoogleAuth = false;
                return;
            }
            String liveUrl = webView.getUrl() != null ? webView.getUrl() : currentMainFrameUrl;
            if (!isTrustedAuthOrigin(liveUrl)) {
                deliveringNativeGoogleAuth = false;
                return;
            }
            String js = "(function(){ if (typeof window.__joyearnOnNativeGoogleAuth === 'function') { window.__joyearnOnNativeGoogleAuth("
                + JSONObject.quote(payload)
                + "); return 'handled'; } return 'deferred'; })()";
            webView.evaluateJavascript(js, value -> {
                deliveringNativeGoogleAuth = false;
                if (value != null && value.contains("handled") && payload.equals(pendingNativeGoogleAuthPayloadJson)) {
                    pendingNativeGoogleAuthPayloadJson = null;
                }
            });
        });
    }

    public final class AndroidGoogleAuthBridge {
        @JavascriptInterface
        public boolean isSupported() {
            return true;
        }

        @JavascriptInterface
        public String getBridgeMode() {
            return JoyEarnCredentialAuthHelper.isConfigured(BuildConfig.GOOGLE_WEB_CLIENT_ID)
                ? "credential_manager"
                : "custom_tabs";
        }

        @JavascriptInterface
        public boolean startNativeGoogleSignIn() {
            if (!isTrustedAuthOrigin(currentMainFrameUrl)) {
                return false;
            }
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed() || webView == null) return;
                String liveUrl = webView.getUrl() != null ? webView.getUrl() : currentMainFrameUrl;
                if (!isTrustedAuthOrigin(liveUrl)) {
                    return;
                }
                pendingNativeGoogleAuthPayloadJson = null;
                deliveringNativeGoogleAuth = false;
                customTabAuthLaunched = false;
                credentialManagerAuthInFlight = true;
                credentialAuthHelper.signIn(
                    JoyEarnWebViewActivity.this,
                    BuildConfig.GOOGLE_WEB_CLIENT_ID,
                    payload -> mainHandler.post(() -> {
                        credentialManagerAuthInFlight = false;
                        if (isFinishing() || isDestroyed()) {
                            return;
                        }
                        pendingNativeGoogleAuthPayloadJson = payload.toString();
                        deliveringNativeGoogleAuth = false;
                        deliverPendingGoogleAuthToWeb();
                    })
                );
            });
            return true;
        }

        @JavascriptInterface
        public boolean startGoogleSignIn(@Nullable String launchUrl) {
            if (!isTrustedAuthOrigin(currentMainFrameUrl)) {
                return false;
            }
            final String targetUrl = (launchUrl != null && launchUrl.startsWith(APP_ORIGIN))
                ? launchUrl
                : (APP_ORIGIN + "/?joyearn_oauth=android");
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed() || webView == null) return;
                String liveUrl = webView.getUrl() != null ? webView.getUrl() : currentMainFrameUrl;
                if (!isTrustedAuthOrigin(liveUrl)) {
                    return;
                }
                pendingNativeGoogleAuthPayloadJson = null;
                deliveringNativeGoogleAuth = false;
                credentialManagerAuthInFlight = false;
                customTabAuthLaunched = true;
                Uri authUri = Uri.parse(targetUrl);
                try {
                    CustomTabsIntent customTabsIntent = new CustomTabsIntent.Builder()
                        .setShowTitle(true)
                        .build();
                    customTabsIntent.launchUrl(JoyEarnWebViewActivity.this, authUri);
                } catch (Exception e) {
                    try {
                        Intent browserIntent = new Intent(Intent.ACTION_VIEW, authUri);
                        browserIntent.addCategory(Intent.CATEGORY_BROWSABLE);
                        startActivity(browserIntent);
                    } catch (Exception fallbackErr) {
                        customTabAuthLaunched = false;
                        try {
                            JSONObject errPayload = new JSONObject();
                            errPayload.put("errorCode", "auth/internal-error");
                            errPayload.put("error", "Could not open secure Google Sign-In.");
                            pendingNativeGoogleAuthPayloadJson = errPayload.toString();
                            deliverPendingGoogleAuthToWeb();
                        } catch (Exception ignored) {
                        }
                    }
                }
            });
            return true;
        }

        @JavascriptInterface
        public void signOutNative() {
            if (!isTrustedAuthOrigin(currentMainFrameUrl)) {
                return;
            }
            pendingNativeGoogleAuthPayloadJson = null;
            deliveringNativeGoogleAuth = false;
            credentialAuthHelper.clearCredentialState(getApplicationContext());
        }

        @JavascriptInterface
        @Nullable
        public String consumePendingAuthResult() {
            if (!isTrustedAuthOrigin(currentMainFrameUrl)) {
                return null;
            }
            String payload = pendingNativeGoogleAuthPayloadJson;
            pendingNativeGoogleAuthPayloadJson = null;
            deliveringNativeGoogleAuth = false;
            return payload;
        }
    }

    public void openNativeCamera(@Nullable String mode, @Nullable String facing) {
        if (isFinishing() || isDestroyed()) return;
        Intent intent = new Intent(this, NativeCameraActivity.class);
        if (mode != null && !mode.isEmpty()) {
            intent.putExtra(NativeCameraActivity.EXTRA_CAPTURE_MODE, mode);
        }
        if (facing != null && !facing.isEmpty()) {
            intent.putExtra(NativeCameraActivity.EXTRA_LENS_FACING, facing);
        }
        nativeCameraLauncher.launch(intent);
    }

    private void deliverNativeMediaToWeb(@NonNull String url, @NonNull String mimeType) {
        if (webView == null || isFinishing() || isDestroyed()) return;
        String js = "if (typeof window.__joyearnOnNativeMediaCaptured === 'function') { window.__joyearnOnNativeMediaCaptured("
            + JSONObject.quote(url) + ", " + JSONObject.quote(mimeType) + "); }";
        webView.post(() -> {
            if (webView != null && !isFinishing() && !isDestroyed()) {
                webView.evaluateJavascript(js, null);
            }
        });
    }

    public final class NativeCameraJsBridge {
        @JavascriptInterface
        public void openNativeCamera(String mode, String facing) {
            runOnUiThread(() -> JoyEarnWebViewActivity.this.openNativeCamera(
                mode,
                (facing == null || facing.isEmpty()) ? "user" : facing
            ));
        }

        @JavascriptInterface
        public String getCameraPermissionStatus() {
            return JoyEarnWebViewActivity.this.computeCameraPermissionStatus();
        }

        @JavascriptInterface
        public String getMicPermissionStatus() {
            return JoyEarnWebViewActivity.this.computeMicPermissionStatus();
        }

        @JavascriptInterface
        public boolean openAppSettings() {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(
                        Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.fromParts("package", getPackageName(), null)
                    );
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(intent);
                } catch (Exception ignored) {
                }
            });
            return true;
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handlePushDeepLinkIntent(intent);
        Uri data = intent != null ? intent.getData() : null;
        if (data != null && "joyearn".equalsIgnoreCase(data.getScheme())) {
            handleDeepLinkUri(data);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
        notifyWebCameraPermissionState();
        if (pendingNativeGoogleAuthPayloadJson != null) {
            deliverPendingGoogleAuthToWeb();
        } else if (customTabAuthLaunched && !credentialManagerAuthInFlight && webView != null && !isFinishing() && !isDestroyed()) {
            customTabAuthLaunched = false;
            webView.post(() -> {
                if (webView != null && !isFinishing() && !isDestroyed()) {
                    webView.evaluateJavascript(
                        "if (typeof window.__joyearnOnNativeAuthResumed === 'function') { window.__joyearnOnNativeAuthResumed(); }",
                        null
                    );
                }
            });
        }
        JoyEarnAdsController controller = JoyEarnAdsController.getInstance();
        controller.resumeBanners();
        if (controller.canRequestAds()) {
            controller.preloadAllFormats(getApplicationContext());
            attachBannerWhenContainerReady();
        } else if (pendingFileCallback == null) {
            controller.retryConsentIfNeeded(this);
        }
    }

    @Override
    protected void onPause() {
        try {
            CookieManager.getInstance().flush();
        } catch (Exception ignored) {
        }
        JoyEarnAdsController.getInstance().pauseBanners();
        if (webView != null) {
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        cancelStartupWatchdog();
        credentialManagerAuthInFlight = false;
        if (isFinishing()) {
            credentialAuthHelper.shutdown();
        } else {
            credentialAuthHelper.cancelActiveRequest();
        }
        if (pendingPermissionRequest != null) {
            try {
                pendingPermissionRequest.deny();
            } catch (Exception ignored) {
            }
            pendingPermissionRequest = null;
        }
        resolvePendingFileCallback(null);
        if (isFinishing()) {
            galleryPickerExecutor.shutdownNow();
        }
        capturedMediaRegistry.clear();
        JoyEarnAdsController.getInstance().destroyBanner();
        JoyEarnAdsController.getInstance().hideNativeAdContainer();
        if (nativeAdContainer != null) {
            nativeAdContainer.removeAllViews();
        }
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }

    @Override
    public void launchCameraCapture(@NonNull ValueCallback<Uri[]> callback, boolean isVideo) {
        resolvePendingFileCallback(null);
        pendingFileCallback = callback;
        pendingCameraOutputUri = null;
        try {
            // Always route camera capture requests directly to in-app CameraX (front-facing default, NEVER Gallery)
            Intent cameraXIntent = new Intent(this, NativeCameraActivity.class);
            cameraXIntent.putExtra(NativeCameraActivity.EXTRA_CAPTURE_MODE, isVideo ? "video" : "photo");
            cameraXIntent.putExtra(NativeCameraActivity.EXTRA_LENS_FACING, "user");
            fileChooserLauncher.launch(cameraXIntent);
        } catch (Exception e) {
            // System Camera intent fallback (explicitly Photo/Video Camera, NEVER Gallery)
            try {
                File outputDir = new File(getCacheDir(), "camera_uploads");
                if (!outputDir.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    outputDir.mkdirs();
                }
                File mediaFile = File.createTempFile("joyearn_cam_", isVideo ? ".mp4" : ".jpg", outputDir);
                pendingCameraOutputUri = FileProvider.getUriForFile(
                    this,
                    getPackageName() + ".fileprovider",
                    mediaFile
                );
                Intent fallbackIntent = isVideo
                    ? JoyEarnWebChromeClient.buildSystemVideoCameraIntent(pendingCameraOutputUri)
                    : JoyEarnWebChromeClient.buildSystemPhotoCameraIntent(pendingCameraOutputUri);
                fileChooserLauncher.launch(fallbackIntent);
            } catch (Exception ignored) {
                resolvePendingFileCallback(null);
            }
        }
    }

    @Override
    public void launchGalleryPicker(@NonNull ValueCallback<Uri[]> callback, @NonNull String[] acceptTypes) {
        launchGalleryPicker(callback, acceptTypes, false);
    }

    @Override
    public void launchGalleryPicker(
        @NonNull ValueCallback<Uri[]> callback,
        @NonNull String[] acceptTypes,
        boolean allowMultiple
    ) {
        resolvePendingFileCallback(null);
        pendingFileCallback = callback;
        pendingCameraOutputUri = null;
        try {
            Intent pickerIntent = JoyEarnWebChromeClient.buildSystemGalleryPickerIntent(acceptTypes, allowMultiple);
            if (pickerIntent.resolveActivity(getPackageManager()) != null) {
                fileChooserLauncher.launch(pickerIntent);
                return;
            }
        } catch (Exception ignored) {
        }
        // Clean fallback to legacy GET_CONTENT if OEM lacks ACTION_PICK_IMAGES activity
        try {
            Intent fallback = new Intent(Intent.ACTION_GET_CONTENT);
            fallback.addCategory(Intent.CATEGORY_OPENABLE);
            fallback.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
            if (allowMultiple) {
                fallback.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            }
            fallback.setType("*/*");
            fallback.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
                "image/jpeg", "image/png", "image/webp",
                "video/mp4", "video/quicktime", "video/webm", "video/3gpp",
                "audio/mpeg", "audio/mp4", "audio/wav", "audio/ogg", "audio/webm"
            });
            fileChooserLauncher.launch(fallback);
        } catch (Exception ignored2) {
            resolvePendingFileCallback(null);
        }
    }

    @Override
    public void requestCameraAudioPermissions(@NonNull PermissionRequest request) {
        if (pendingPermissionRequest != null && pendingPermissionRequest != request) {
            try {
                pendingPermissionRequest.deny();
            } catch (Exception ignored) {
            }
            pendingPermissionRequest = null;
        }

        String[] requestedResources = request.getResources() != null
            ? request.getResources()
            : new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE};

        boolean wantsVideo = false;
        boolean wantsAudio = false;
        for (String res : requestedResources) {
            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(res)) wantsVideo = true;
            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(res)) wantsAudio = true;
        }

        boolean hasCamera = ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
            == PackageManager.PERMISSION_GRANTED;
        boolean hasAudio = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
            == PackageManager.PERMISSION_GRANTED;

        List<String> needed = new ArrayList<>();
        if (wantsVideo && !hasCamera) needed.add(Manifest.permission.CAMERA);
        if (wantsAudio && !hasAudio) needed.add(Manifest.permission.RECORD_AUDIO);

        if (needed.isEmpty()) {
            Map<String, Boolean> currentMap = new HashMap<>();
            currentMap.put(Manifest.permission.CAMERA, hasCamera);
            currentMap.put(Manifest.permission.RECORD_AUDIO, hasAudio);
            String[] granted = resolveGrantedWebResources(request, currentMap);
            if (granted.length > 0) {
                request.grant(granted);
            } else {
                request.deny();
            }
            return;
        }

        if (wantsVideo && !hasCamera && "permanently_blocked".equals(computeCameraPermissionStatus())) {
            pendingPermissionRequest = null;
            request.deny();
            notifyWebCameraPermissionState();
            return;
        }
        if (!wantsVideo && wantsAudio && !hasAudio && "permanently_blocked".equals(computeMicPermissionStatus())) {
            pendingPermissionRequest = null;
            request.deny();
            notifyWebCameraPermissionState();
            return;
        }

        pendingPermissionRequest = request;
        permissionLauncher.launch(needed.toArray(new String[0]));
    }

    @NonNull
    private String[] resolveGrantedWebResources(
        @NonNull PermissionRequest request,
        @NonNull Map<String, Boolean> grantMap
    ) {
        boolean cameraGranted = Boolean.TRUE.equals(grantMap.get(Manifest.permission.CAMERA))
            || ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
        boolean audioGranted = Boolean.TRUE.equals(grantMap.get(Manifest.permission.RECORD_AUDIO))
            || ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;

        List<String> grantedResources = new ArrayList<>();
        String[] requested = request.getResources() != null ? request.getResources() : new String[0];
        for (String res : requested) {
            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(res) && cameraGranted) {
                grantedResources.add(res);
            } else if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(res) && audioGranted) {
                grantedResources.add(res);
            }
        }
        return grantedResources.toArray(new String[0]);
    }
}
