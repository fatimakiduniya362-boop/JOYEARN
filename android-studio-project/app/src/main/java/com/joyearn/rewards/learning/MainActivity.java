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

    private static final int REQUEST_NATIVE_CAMERA = 1042;
    private Uri lastCapturedMediaUri;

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
        } else if (data != null && webView != null) {
            webView.loadUrl(data.toString());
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

    @SuppressWarnings("deprecation")
    public void openNativeCamera() {
        Intent cameraIntent = new Intent(this, NativeCameraActivity.class);
        startActivityForResult(cameraIntent, REQUEST_NATIVE_CAMERA);
    }

    @Override
    @SuppressWarnings("deprecation")
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQUEST_NATIVE_CAMERA && resultCode == RESULT_OK && data != null) {
            lastCapturedMediaUri = data.getData();
        }
    }

    public Uri getLastCapturedMediaUri() {
        return lastCapturedMediaUri;
    }

    protected Uri getLaunchingUrl() {
        return Uri.parse(APP_ORIGIN);
    }
}
