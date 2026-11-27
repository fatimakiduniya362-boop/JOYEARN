package com.joyearn.rewards.learning;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.annotation.NonNull;

import org.json.JSONObject;

/**
 * WebView JavascriptInterface bridge exposing real Google AdMob formats & diagnostics
 * to the JoyEarn web application when hosted in an embedded WebView shell.
 */
public class AndroidAdMobBridge {

    private final Activity activity;
    private final WebView webView;

    public AndroidAdMobBridge(@NonNull Activity activity, @NonNull WebView webView) {
        this.activity = activity;
        this.webView = webView;
    }

    @JavascriptInterface
    public String getDiagnosticsJson() {
        return JoyEarnAdsController.getInstance().getDiagnosticsJson();
    }

    @JavascriptInterface
    public boolean isFormatReady(final String format) {
        return format != null && JoyEarnAdsController.getInstance().isFormatReady(format);
    }

    @JavascriptInterface
    public void preloadAll() {
        activity.runOnUiThread(() ->
            JoyEarnAdsController.getInstance().preloadAllFormats(activity.getApplicationContext())
        );
    }

    @JavascriptInterface
    public void pauseBanners() {
        activity.runOnUiThread(() -> JoyEarnAdsController.getInstance().pauseBanners());
    }

    @JavascriptInterface
    public void resumeBanners() {
        activity.runOnUiThread(() -> JoyEarnAdsController.getInstance().resumeBanners());
    }

    @JavascriptInterface
    public void setWorkflowBusy(final String reason, final boolean busy) {
        if (reason == null || reason.trim().isEmpty()) return;
        JoyEarnAdsController.getInstance().setWorkflowBusy(reason.trim(), busy);
    }

    @JavascriptInterface
    public void showInterstitial(final String callbackName) {
        activity.runOnUiThread(() -> {
            boolean shown = JoyEarnAdsController.getInstance().showInterstitial(
                activity,
                new JoyEarnAdsController.InterstitialShowCallback() {
                    @Override
                    public void onDismissed() {
                        dispatchJsCallback(callbackName, "{\"shown\":true,\"dismissed\":true}");
                    }

                    @Override
                    public void onFailedToShow(@NonNull String errorCode, @NonNull String errorMessage, @NonNull String errorDomain) {
                        dispatchJsCallback(
                            callbackName,
                            "{\"shown\":false,\"showError\":true,\"errorCode\":" + JSONObject.quote(errorCode) +
                                ",\"errorDomain\":" + JSONObject.quote(errorDomain) +
                                ",\"error\":" + JSONObject.quote(errorMessage) + "}"
                        );
                    }
                }
            );
            if (!shown) {
                dispatchJsCallback(callbackName, "{\"shown\":false,\"error\":\"Interstitial not ready\"}");
            }
        });
    }

    @JavascriptInterface
    public void showRewardedAd(final String adUnitId, final String placement, final String callbackName) {
        activity.runOnUiThread(() -> {
            String nonce = placement + "_" + System.currentTimeMillis();
            boolean shown = JoyEarnAdsController.getInstance().showRewardedForInAppPerk(
                activity,
                nonce,
                new JoyEarnAdsController.NonCashPerkCallback() {
                    private boolean earned = false;
                    private String unlockedPerkType = "eligible_reward_point";
                    private int unlockedAmount = 1;
                    private String unlockedTxId = nonce;
                    private boolean settled = false;

                    @Override
                    public void onPerkUnlocked(@NonNull String perkType, int amount, @NonNull String rewardTxId) {
                        earned = true;
                        unlockedPerkType = perkType;
                        unlockedAmount = Math.max(1, Math.min(1, amount));
                        unlockedTxId = rewardTxId;
                    }

                    @Override
                    public void onAdClosed() {
                        if (settled) return;
                        settled = true;
                        if (earned) {
                            dispatchJsCallback(
                                callbackName,
                                "{\"earned\":true,\"perkType\":" + JSONObject.quote(unlockedPerkType) +
                                    ",\"amount\":" + unlockedAmount +
                                    ",\"txId\":" + JSONObject.quote(unlockedTxId) + "}"
                            );
                        } else {
                            dispatchJsCallback(callbackName, "{\"earned\":false}");
                        }
                    }

                    @Override
                    public void onAdFailedToShow(@NonNull String errorCode, @NonNull String errorMessage, @NonNull String errorDomain) {
                        if (settled) return;
                        settled = true;
                        dispatchJsCallback(
                            callbackName,
                            "{\"earned\":false,\"showError\":true,\"errorCode\":" + JSONObject.quote(errorCode) +
                                ",\"errorDomain\":" + JSONObject.quote(errorDomain) +
                                ",\"error\":" + JSONObject.quote(errorMessage) + "}"
                        );
                    }
                }
            );
            if (!shown) {
                dispatchJsCallback(callbackName, "{\"earned\":false,\"error\":\"Rewarded ad unavailable\"}");
            }
        });
    }

    @JavascriptInterface
    public void showRewardedInterstitialAd(final String placement, final String callbackName) {
        activity.runOnUiThread(() -> {
            String nonce = placement + "_ri_" + System.currentTimeMillis();
            boolean shown = JoyEarnAdsController.getInstance().showRewardedInterstitialForInAppPerk(
                activity,
                nonce,
                new JoyEarnAdsController.NonCashPerkCallback() {
                    private boolean earned = false;
                    private String unlockedPerkType = "eligible_reward_point";
                    private int unlockedAmount = 1;
                    private String unlockedTxId = nonce;
                    private boolean settled = false;

                    @Override
                    public void onPerkUnlocked(@NonNull String perkType, int amount, @NonNull String rewardTxId) {
                        earned = true;
                        unlockedPerkType = perkType;
                        unlockedAmount = Math.max(1, Math.min(1, amount));
                        unlockedTxId = rewardTxId;
                    }

                    @Override
                    public void onAdClosed() {
                        if (settled) return;
                        settled = true;
                        if (earned) {
                            dispatchJsCallback(
                                callbackName,
                                "{\"earned\":true,\"perkType\":" + JSONObject.quote(unlockedPerkType) +
                                    ",\"amount\":" + unlockedAmount +
                                    ",\"txId\":" + JSONObject.quote(unlockedTxId) + "}"
                            );
                        } else {
                            dispatchJsCallback(callbackName, "{\"earned\":false}");
                        }
                    }

                    @Override
                    public void onAdFailedToShow(@NonNull String errorCode, @NonNull String errorMessage, @NonNull String errorDomain) {
                        if (settled) return;
                        settled = true;
                        dispatchJsCallback(
                            callbackName,
                            "{\"earned\":false,\"showError\":true,\"errorCode\":" + JSONObject.quote(errorCode) +
                                ",\"errorDomain\":" + JSONObject.quote(errorDomain) +
                                ",\"error\":" + JSONObject.quote(errorMessage) + "}"
                        );
                    }
                }
            );
            if (!shown) {
                dispatchJsCallback(callbackName, "{\"earned\":false,\"error\":\"Rewarded interstitial unavailable\"}");
            }
        });
    }

    @JavascriptInterface
    public void openPrivacyOptions() {
        activity.runOnUiThread(() ->
            JoyEarnAdsController.getInstance().showPrivacyOptionsForm(activity)
        );
    }

    private void dispatchJsCallback(final String callbackName, final String jsonPayload) {
        if (callbackName == null || callbackName.isEmpty()) return;
        webView.post(() -> {
            String safeName = callbackName.replaceAll("[^A-Za-z0-9_]", "");
            webView.evaluateJavascript(
                "if(typeof window['" + safeName + "']==='function'){window['" + safeName + "'](" + jsonPayload + ");}",
                null
            );
        });
    }
}
