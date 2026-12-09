package com.joyearn.rewards.learning;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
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
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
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
    private static final String BUNDLED_FALLBACK_URL =
        "https://appassets.androidplatform.net/index.html";

    protected WebView webView;
    protected FrameLayout bannerContainer;
    protected FrameLayout nativeAdContainer;
    private boolean fallbackLoaded = false;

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

    @Nullable
    private ValueCallback<Uri[]> pendingFileCallback;
    @Nullable
    private Uri pendingCameraOutputUri;
    @Nullable
    private PermissionRequest pendingPermissionRequest;
    @Nullable
    protected Uri lastCapturedNativeMediaUri;

    private final ActivityResultLauncher<Intent> fileChooserLauncher =
        registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
            if (pendingFileCallback == null) return;
            Uri[] results = null;
            if (result.getResultCode() == RESULT_OK) {
                if (result.getData() != null && result.getData().getData() != null) {
                    results = new Uri[]{result.getData().getData()};
                } else if (pendingCameraOutputUri != null) {
                    results = new Uri[]{pendingCameraOutputUri};
                }
            }
            pendingFileCallback.onReceiveValue(results);
            pendingFileCallback = null;
            pendingCameraOutputUri = null;
        });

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
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(true);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);

        NativeCameraJsBridge cameraBridge = new NativeCameraJsBridge();
        webView.addJavascriptInterface(new AndroidAdMobBridge(this, webView), "AndroidAdMob");
        webView.addJavascriptInterface(cameraBridge, "AndroidCameraBridge");
        webView.addJavascriptInterface(cameraBridge, "JoyEarnNativeCamera");
        webView.setWebChromeClient(new JoyEarnWebChromeClient(this, this));
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri == null) return false;
                if ("joyearn".equalsIgnoreCase(uri.getScheme())) {
                    handleDeepLinkUri(uri);
                    return true;
                }
                if ("file".equalsIgnoreCase(uri.getScheme())) {
                    return false;
                }
                String host = uri.getHost();
                if (host != null && (host.endsWith(".run.app")
                    || host.endsWith(".workers.dev")
                    || host.endsWith(".pages.dev")
                    || host.endsWith(".web.app")
                    || host.endsWith(".firebaseapp.com")
                    || NATIVE_MEDIA_HOST.equalsIgnoreCase(host)
                    || host.equals("localhost")
                    || host.equals("127.0.0.1"))) {
                    return false;
                }
                try {
                    CustomTabsIntent customTabsIntent = new CustomTabsIntent.Builder().build();
                    customTabsIntent.launchUrl(JoyEarnWebViewActivity.this, uri);
                    return true;
                } catch (Exception ignored) {
                    return false;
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
                        try {
                            InputStream is = getAssets().open("www/" + cleanRel);
                            return new WebResourceResponse(guessAssetMimeType(cleanRel), "UTF-8", is);
                        } catch (Exception ignored) {
                        }
                    }
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request != null && request.isForMainFrame() && !fallbackLoaded) {
                    fallbackLoaded = true;
                    view.loadUrl(BUNDLED_FALLBACK_URL);
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
                super.onReceivedHttpError(view, request, errorResponse);
                if (request != null
                    && request.isForMainFrame()
                    && errorResponse != null
                    && errorResponse.getStatusCode() >= 400
                    && !fallbackLoaded) {
                    fallbackLoaded = true;
                    view.loadUrl(BUNDLED_FALLBACK_URL);
                }
            }
        });

        JoyEarnAdsController.getInstance().gatherConsentAndInitialize(this, (canRequestAds, errorMessage) -> {
            if (canRequestAds && !isFinishing() && !isDestroyed()) {
                JoyEarnAdsController.getInstance().preloadAllFormats(getApplicationContext());
                attachBannerWhenContainerReady();
            }
        });

        Uri data = getIntent() != null ? getIntent().getData() : null;
        if (data != null && "joyearn".equalsIgnoreCase(data.getScheme())) {
            handleDeepLinkUri(data);
            webView.loadUrl(getInitialAppUrl());
        } else {
            String launchUrl = data != null ? data.toString() : getInitialAppUrl();
            if (!JoyEarnAdsController.getInstance().isNetworkAvailable(getApplicationContext())) {
                fallbackLoaded = true;
                webView.loadUrl(BUNDLED_FALLBACK_URL);
            } else {
                webView.loadUrl(launchUrl);
            }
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

    protected String getInitialAppUrl() {
        return APP_ORIGIN;
    }

    private static String guessAssetMimeType(String path) {
        String lower = path.toLowerCase();
        if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "application/javascript";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".json") || lower.endsWith(".webmanifest")) return "application/json";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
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
        } else if ("privacy-options".equalsIgnoreCase(host)) {
            JoyEarnAdsController.getInstance().showPrivacyOptionsForm(this);
        } else if ("ad-inspector".equalsIgnoreCase(host)) {
            JoyEarnAdsController.getInstance().openAdInspector(this, (opened, err) -> {});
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
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
        notifyWebCameraPermissionState();
        JoyEarnAdsController controller = JoyEarnAdsController.getInstance();
        controller.resumeBanners();
        if (controller.canRequestAds()) {
            controller.preloadAllFormats(getApplicationContext());
            attachBannerWhenContainerReady();
        } else {
            controller.retryConsentIfNeeded(this);
        }
    }

    @Override
    protected void onPause() {
        JoyEarnAdsController.getInstance().pauseBanners();
        if (webView != null) {
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (pendingPermissionRequest != null) {
            try {
                pendingPermissionRequest.deny();
            } catch (Exception ignored) {
            }
            pendingPermissionRequest = null;
        }
        if (pendingFileCallback != null) {
            pendingFileCallback.onReceiveValue(null);
            pendingFileCallback = null;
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
        if (pendingFileCallback != null) {
            pendingFileCallback.onReceiveValue(null);
        }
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
                pendingFileCallback.onReceiveValue(null);
                pendingFileCallback = null;
                pendingCameraOutputUri = null;
            }
        }
    }

    @Override
    public void launchGalleryPicker(@NonNull ValueCallback<Uri[]> callback, @NonNull String[] acceptTypes) {
        if (pendingFileCallback != null) {
            pendingFileCallback.onReceiveValue(null);
        }
        pendingFileCallback = callback;
        pendingCameraOutputUri = null;
        fileChooserLauncher.launch(JoyEarnWebChromeClient.buildSystemGalleryVideoPickerIntent());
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
