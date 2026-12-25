package com.joyearn.rewards.learning;

import android.app.Activity;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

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

    private boolean isTrustedWebViewOrigin() {
        String currentUrl = webView.getUrl();
        if (currentUrl == null || currentUrl.isEmpty()) {
            return false;
        }
        if (currentUrl.startsWith(JoyEarnWebViewActivity.APP_ORIGIN)) {
            return true;
        }
        if (currentUrl.startsWith("file:///android_asset/www/")) {
            return true;
        }
        try {
            Uri uri = Uri.parse(currentUrl);
            String scheme = uri.getScheme();
            String host = uri.getHost();
            if (host == null) return false;
            if ("https".equalsIgnoreCase(scheme) && (
                "appassets.androidplatform.net".equalsIgnoreCase(host) ||
                host.endsWith(".workers.dev") ||
                host.endsWith(".pages.dev") ||
                host.endsWith(".web.app") ||
                host.endsWith(".firebaseapp.com")
            )) {
                return true;
            }
            if (("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme))
                && ("localhost".equalsIgnoreCase(host) || "127.0.0.1".equals(host))) {
                return true;
            }
        } catch (Exception ignored) {
            return false;
        }
        return false;
    }

    @NonNull
    private static String sanitizeIdentifier(@Nullable String raw, @NonNull String fallback) {
        if (raw == null) return fallback;
        String clean = raw.trim().replaceAll("[^A-Za-z0-9_.-]", "_");
        if (clean.isEmpty()) return fallback;
        return clean.length() > 64 ? clean.substring(0, 64) : clean;
    }

    @JavascriptInterface
    public void preloadAll() {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController.getInstance().preloadAllFormats(activity.getApplicationContext());
        });
    }

    @JavascriptInterface
    public void preloadAllAds() {
        preloadAll();
    }

    @JavascriptInterface
    public void pauseBanners() {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController.getInstance().pauseBanners();
        });
    }

    @JavascriptInterface
    public void resumeBanners() {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController.getInstance().resumeBanners();
        });
    }

    @JavascriptInterface
    public void setWorkflowBusy(final String reason, final boolean busy) {
        final String cleanReason = sanitizeIdentifier(reason, "");
        if (cleanReason.isEmpty()) return;
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController.getInstance().setWorkflowBusy(cleanReason, busy);
        });
    }

    @JavascriptInterface
    public void setActiveUserUid(final String userUid) {
        final String cleanUid = (userUid == null || userUid.trim().isEmpty())
            ? null
            : sanitizeIdentifier(userUid, "");
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController.getInstance().setCurrentUserUid(cleanUid);
        });
    }

    @JavascriptInterface
    public void applyRuntimeConfig(final String jsonConfig) {
        if (jsonConfig == null || jsonConfig.length() > 4096) return;
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController.getInstance().applyRuntimeConfigJson(activity.getApplicationContext(), jsonConfig);
        });
    }

    @JavascriptInterface
    public void showInterstitial(final String callbackName) {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) {
                dispatchJsCallback(callbackName, "{\"shown\":false,\"skipRetry\":true,\"reasonCode\":\"UNTRUSTED_ORIGIN\",\"error\":\"Untrusted origin\"}");
                return;
            }
            JoyEarnAdsController controller = JoyEarnAdsController.getInstance();
            boolean shown = controller.showInterstitial(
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
                String reasonCode = controller.getLastRejectReasonCode() != null ? controller.getLastRejectReasonCode() : "AD_NOT_READY";
                String reasonMsg = controller.getLastRejectMessage() != null ? controller.getLastRejectMessage() : "Interstitial not ready";
                dispatchJsCallback(
                    callbackName,
                    "{\"shown\":false,\"skipRetry\":true,\"reasonCode\":" + JSONObject.quote(reasonCode) +
                        ",\"errorCode\":" + JSONObject.quote(reasonCode) +
                        ",\"error\":" + JSONObject.quote(reasonMsg) + "}"
                );
            }
        });
    }

    @JavascriptInterface
    public void showRewardedAd(final String adUnitId, final String placement, final String callbackName) {
        showRewardedAdWithNonce(adUnitId, placement, callbackName, "");
    }

    @JavascriptInterface
    public void showRewardedAdWithNonce(
        final String adUnitId,
        final String placement,
        final String callbackName,
        final String rewardNonce
    ) {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) {
                dispatchJsCallback(callbackName, "{\"earned\":false,\"skipRetry\":true,\"reasonCode\":\"UNTRUSTED_ORIGIN\",\"error\":\"Untrusted origin\"}");
                return;
            }
            String safePlacement = sanitizeIdentifier(placement, "rewarded");
            String providedNonce = sanitizeIdentifier(rewardNonce, "");
            String nonce = !providedNonce.isEmpty()
                ? providedNonce
                : (safePlacement + "_" + System.currentTimeMillis());
            JoyEarnAdsController controller = JoyEarnAdsController.getInstance();
            boolean shown = controller.showRewardedForInAppPerk(
                activity,
                nonce,
                new JoyEarnAdsController.NonCashPerkCallback() {
                    private boolean earned = false;
                    private String unlockedPerkType = "in_app_perk";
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
                String reasonCode = controller.getLastRejectReasonCode() != null ? controller.getLastRejectReasonCode() : "AD_NOT_READY";
                String reasonMsg = controller.getLastRejectMessage() != null ? controller.getLastRejectMessage() : "Rewarded ad unavailable";
                dispatchJsCallback(
                    callbackName,
                    "{\"earned\":false,\"skipRetry\":true,\"reasonCode\":" + JSONObject.quote(reasonCode) +
                        ",\"errorCode\":" + JSONObject.quote(reasonCode) +
                        ",\"error\":" + JSONObject.quote(reasonMsg) + "}"
                );
            }
        });
    }

    @JavascriptInterface
    public void showRewardedInterstitialAd(final String placement, final String callbackName) {
        showRewardedInterstitialAdWithNonce(placement, callbackName, "");
    }

    @JavascriptInterface
    public void showRewardedInterstitialAdWithNonce(
        final String placement,
        final String callbackName,
        final String rewardNonce
    ) {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) {
                dispatchJsCallback(callbackName, "{\"earned\":false,\"skipRetry\":true,\"reasonCode\":\"UNTRUSTED_ORIGIN\",\"error\":\"Untrusted origin\"}");
                return;
            }
            String safePlacement = sanitizeIdentifier(placement, "rewarded_interstitial");
            String providedNonce = sanitizeIdentifier(rewardNonce, "");
            String nonce = !providedNonce.isEmpty()
                ? providedNonce
                : (safePlacement + "_ri_" + System.currentTimeMillis());
            JoyEarnAdsController controller = JoyEarnAdsController.getInstance();
            boolean shown = controller.showRewardedInterstitialForInAppPerk(
                activity,
                nonce,
                new JoyEarnAdsController.NonCashPerkCallback() {
                    private boolean earned = false;
                    private String unlockedPerkType = "in_app_perk";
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
                String reasonCode = controller.getLastRejectReasonCode() != null ? controller.getLastRejectReasonCode() : "AD_NOT_READY";
                String reasonMsg = controller.getLastRejectMessage() != null ? controller.getLastRejectMessage() : "Rewarded interstitial unavailable";
                dispatchJsCallback(
                    callbackName,
                    "{\"earned\":false,\"skipRetry\":true,\"reasonCode\":" + JSONObject.quote(reasonCode) +
                        ",\"errorCode\":" + JSONObject.quote(reasonCode) +
                        ",\"error\":" + JSONObject.quote(reasonMsg) + "}"
                );
            }
        });
    }

    @JavascriptInterface
    public void showAppOpenAd(final String callbackName) {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) {
                dispatchJsCallback(callbackName, "{\"shown\":false,\"reason\":\"untrusted_origin\"}");
                return;
            }
            final boolean[] callFinished = new boolean[]{false};
            final boolean[] shownResult = new boolean[]{false};
            JoyEarnAdsController controller = JoyEarnAdsController.getInstance();
            boolean shown = controller.showAppOpenIfAvailable(
                activity,
                () -> {
                    if (!callFinished[0]) {
                        return;
                    }
                    String reasonCode = controller.getLastRejectReasonCode() != null ? controller.getLastRejectReasonCode() : "not_ready_or_cooldown";
                    dispatchJsCallback(
                        callbackName,
                        shownResult[0]
                            ? "{\"shown\":true,\"dismissed\":true}"
                            : "{\"shown\":false,\"reason\":" + JSONObject.quote(reasonCode) + "}"
                    );
                }
            );
            shownResult[0] = shown;
            callFinished[0] = true;
            if (!shown) {
                String reasonCode = controller.getLastRejectReasonCode() != null ? controller.getLastRejectReasonCode() : "not_ready_or_cooldown";
                dispatchJsCallback(callbackName, "{\"shown\":false,\"reason\":" + JSONObject.quote(reasonCode) + "}");
            }
        });
    }

    @JavascriptInterface
    public void showBanner(final String placement) {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController.getInstance().setBannerVisible(true);
        });
    }

    @JavascriptInterface
    public void showBannerAd(final String placement) {
        showBanner(placement);
    }

    @JavascriptInterface
    public void hideBanner() {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController.getInstance().setBannerVisible(false);
        });
    }

    @JavascriptInterface
    public void hideBannerAd() {
        hideBanner();
    }

    @JavascriptInterface
    public void showNativeAd(final String placement) {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController.getInstance().setNativeUiActive(true);
        });
    }

    @JavascriptInterface
    public void hideNativeAd() {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController.getInstance().setNativeUiActive(false);
        });
    }

    @JavascriptInterface
    public void requestNativeAd(final String callbackName) {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) {
                dispatchJsCallback(callbackName, "{\"loaded\":false,\"error\":\"Untrusted origin\"}");
                return;
            }
            JoyEarnAdsController.getInstance().loadNativeAdData(
                activity.getApplicationContext(),
                (loaded, nativeAd, errorMessage) -> {
                    try {
                        JSONObject payload = new JSONObject();
                        payload.put("loaded", loaded && nativeAd != null);
                        if (loaded && nativeAd != null) {
                            boolean nativeUiAttached =
                                JoyEarnAdsController.getInstance().attachNativeAdUiIfActive(activity, nativeAd);
                            payload.put("hasNativeUiAttached", nativeUiAttached);
                            payload.put("headline", nativeAd.getHeadline() != null ? nativeAd.getHeadline() : "");
                            payload.put("body", nativeAd.getBody() != null ? nativeAd.getBody() : "");
                            payload.put("advertiser", nativeAd.getAdvertiser() != null ? nativeAd.getAdvertiser() : "");
                            payload.put("callToAction", nativeAd.getCallToAction() != null ? nativeAd.getCallToAction() : "");
                            if (nativeAd.getResponseInfo() != null && nativeAd.getResponseInfo().getResponseId() != null) {
                                payload.put("responseId", nativeAd.getResponseInfo().getResponseId());
                            }
                            if (nativeAd.getResponseInfo() != null && nativeAd.getResponseInfo().getLoadedAdapterResponseInfo() != null) {
                                payload.put("adSourceName", nativeAd.getResponseInfo().getLoadedAdapterResponseInfo().getAdSourceName());
                            }
                        } else if (errorMessage != null) {
                            payload.put("error", errorMessage);
                        }
                        dispatchJsCallback(callbackName, payload.toString());
                    } catch (Exception e) {
                        dispatchJsCallback(callbackName, "{\"loaded\":false}");
                    }
                }
            );
        });
    }

    @JavascriptInterface
    public void openPrivacyOptions() {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController.getInstance().showPrivacyOptionsForm(activity);
        });
    }

    @JavascriptInterface
    public void retryConsentAndPreload() {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) return;
            JoyEarnAdsController controller = JoyEarnAdsController.getInstance();
            if (controller.canRequestAds()) {
                controller.preloadAllFormats(activity.getApplicationContext());
            } else {
                controller.retryConsentIfNeeded(activity);
            }
        });
    }

    @JavascriptInterface
    public void openAdInspector(final String callbackName) {
        activity.runOnUiThread(() -> {
            if (!isTrustedWebViewOrigin()) {
                dispatchJsCallback(callbackName, "{\"opened\":false,\"error\":\"Untrusted origin\"}");
                return;
            }
            JoyEarnAdsController.getInstance().openAdInspector(activity, (opened, errorMessage) -> {
                try {
                    JSONObject payload = new JSONObject();
                    payload.put("opened", opened);
                    if (errorMessage != null) {
                        payload.put("error", errorMessage);
                    }
                    dispatchJsCallback(callbackName, payload.toString());
                } catch (Exception e) {
                    dispatchJsCallback(callbackName, "{\"opened\":false}");
                }
            });
        });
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
