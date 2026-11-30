package com.joyearn.rewards.learning;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.CookieManager;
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
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;

import java.io.File;
import java.io.InputStream;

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
        "https://ais-pre-yu4imjtkrbbrtd3hcg63dd-498458785197.asia-east1.run.app";
    private static final String BUNDLED_FALLBACK_URL = "file:///android_asset/www/index.html";

    protected WebView webView;
    protected FrameLayout bannerContainer;
    protected FrameLayout nativeAdContainer;
    private boolean fallbackLoaded = false;

    @Nullable
    private ValueCallback<Uri[]> pendingFileCallback;
    @Nullable
    private Uri pendingCameraOutputUri;
    @Nullable
    private PermissionRequest pendingPermissionRequest;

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

    private final ActivityResultLauncher<String[]> permissionLauncher =
        registerForActivityResult(new ActivityResultContracts.RequestMultiplePermissions(), grantMap -> {
            if (pendingPermissionRequest == null) return;
            boolean cameraGranted = Boolean.TRUE.equals(grantMap.get(Manifest.permission.CAMERA));
            if (cameraGranted) {
                pendingPermissionRequest.grant(pendingPermissionRequest.getResources());
            } else {
                pendingPermissionRequest.deny();
            }
            pendingPermissionRequest = null;
        });

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_joyearn_webview);

        webView = findViewById(R.id.joyearn_webview);
        bannerContainer = findViewById(R.id.banner_ad_container);
        nativeAdContainer = findViewById(R.id.native_ad_container);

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

        webView.addJavascriptInterface(new AndroidAdMobBridge(this, webView), "AndroidAdMob");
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
                if (host != null && (host.endsWith(".run.app") || host.equals("localhost") || host.equals("127.0.0.1"))) {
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
            startActivity(new Intent(this, NativeCameraActivity.class));
        } else if ("privacy-options".equalsIgnoreCase(host)) {
            JoyEarnAdsController.getInstance().showPrivacyOptionsForm(this);
        } else if ("ad-inspector".equalsIgnoreCase(host)) {
            JoyEarnAdsController.getInstance().openAdInspector(this, (opened, err) -> {});
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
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
        if (pendingFileCallback != null) {
            pendingFileCallback.onReceiveValue(null);
            pendingFileCallback = null;
        }
        JoyEarnAdsController.getInstance().destroyBanner();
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
            Intent intent = JoyEarnWebChromeClient.buildSystemVideoCameraIntent(pendingCameraOutputUri);
            fileChooserLauncher.launch(intent);
        } catch (Exception e) {
            pendingFileCallback.onReceiveValue(null);
            pendingFileCallback = null;
            pendingCameraOutputUri = null;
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
        boolean hasCamera = ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
            == PackageManager.PERMISSION_GRANTED;
        boolean hasAudio = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
            == PackageManager.PERMISSION_GRANTED;
        if (hasCamera && hasAudio) {
            request.grant(request.getResources());
            return;
        }
        pendingPermissionRequest = request;
        permissionLauncher.launch(new String[]{
            Manifest.permission.CAMERA,
            Manifest.permission.RECORD_AUDIO
        });
    }
}
