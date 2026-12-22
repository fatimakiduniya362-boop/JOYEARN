package com.joyearn.rewards.learning;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;

/**
 * Primary launcher activity for JoyEarn.
 * Extends JoyEarnWebViewActivity so the Android AdMob SDK, UMP consent, Adaptive Banner,
 * Native Advanced, Interstitial, Rewarded, Rewarded Interstitial, and App Open ads execute
 * natively on real user devices instead of launching an external Chrome TWA tab where AdMob
 * bridges are unavailable.
 */
public class MainActivity extends JoyEarnWebViewActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        Uri data = intent != null ? intent.getData() : null;
        if (data != null && "joyearn".equalsIgnoreCase(data.getScheme())) {
            handleDeepLinkUri(data);
        } else if (data != null && intent != null && Intent.ACTION_VIEW.equals(intent.getAction()) && webView != null) {
            webView.loadUrl(sanitizeLaunchUrlForApp(data));
        }
    }

    @Override
    protected void handleDeepLinkUri(Uri data) {
        if (data == null) return;
        if ("camera".equalsIgnoreCase(data.getHost())) {
            openNativeCamera();
        } else {
            super.handleDeepLinkUri(data);
        }
    }

    @Override
    protected void onPause() {
        JoyEarnAdsController.getInstance().pauseBanners();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (isFinishing()) {
            JoyEarnAdsController.getInstance().destroyAll();
        }
        super.onDestroy();
    }

    public void openNativeCamera() {
        openNativeCamera("video", "user");
    }

    public Uri getLastCapturedMediaUri() {
        return lastCapturedNativeMediaUri;
    }

    protected Uri getLaunchingUrl() {
        return Uri.parse(APP_ORIGIN);
    }
}
