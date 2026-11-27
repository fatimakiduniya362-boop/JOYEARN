package com.joyearn.rewards.learning;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import com.google.androidbrowserhelper.trusted.LauncherActivity;

public class MainActivity extends LauncherActivity {

    private static final int REQUEST_NATIVE_CAMERA = 1042;
    private Uri lastCapturedMediaUri;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Request Google UMP consent and initialize Google Mobile Ads SDK safely once consent permits
        JoyEarnAdsController.getInstance().gatherConsentAndInitialize(this, (canRequestAds, errorMessage) -> {
            if (canRequestAds && !isFinishing() && !isDestroyed()) {
                JoyEarnAdsController.getInstance().preloadAllFormats(getApplicationContext());
            }
        });

        // Handle explicit native deep links cleanly (camera or UMP privacy options)
        handleDeepLinkIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleDeepLinkIntent(intent);
    }

    private void handleDeepLinkIntent(Intent intent) {
        Uri data = intent != null ? intent.getData() : null;
        if (data != null && "camera".equalsIgnoreCase(data.getHost())) {
            openNativeCamera();
        } else if (data != null && "privacy-options".equalsIgnoreCase(data.getHost())) {
            JoyEarnAdsController.getInstance().showPrivacyOptionsForm(this);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        JoyEarnAdsController.getInstance().resumeBanners();
        if (JoyEarnAdsController.getInstance().canRequestAds()) {
            JoyEarnAdsController.getInstance().preloadAllFormats(getApplicationContext());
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

    @Override
    protected Uri getLaunchingUrl() {
        return Uri.parse("https://ais-pre-yu4imjtkrbbrtd3hcg63dd-498458785197.asia-east1.run.app");
    }
}
