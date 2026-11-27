package com.joyearn.rewards.learning;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.DisplayMetrics;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.os.HandlerCompat;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdLoader;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.appopen.AppOpenAd;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.nativead.MediaView;
import com.google.android.gms.ads.nativead.NativeAd;
import com.google.android.gms.ads.nativead.NativeAdOptions;
import com.google.android.gms.ads.nativead.NativeAdView;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.gms.ads.rewarded.ServerSideVerificationOptions;
import com.google.android.gms.ads.rewardedinterstitial.RewardedInterstitialAd;
import com.google.android.gms.ads.rewardedinterstitial.RewardedInterstitialAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import org.json.JSONObject;

import java.lang.ref.WeakReference;
import java.util.Collections;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Centralized Smart Ads Engine for JoyEarn (Google AdMob + Google UMP).
 *
 * Reliability, Lifecycle & Security Guarantees:
 * - Explicit AdLifecycleState machine per format prevents invalid transitions,
 *   duplicate loads, duplicate shows, and reuse of consumed ad objects.
 * - SDK initialization gate ensures MobileAds.initialize() completes before loading.
 * - Single-flight load guards prevent duplicate concurrent ad requests per format.
 * - Expiration timestamps (App Open: 4h; Interstitial/Rewarded/RewardedInterstitial: 55m)
 *   invalidate stale ads and auto-reload fresh inventory.
 * - Controlled exponential backoff (5s, 15s, 45s, 120s; max 4 attempts per window)
 *   plus automatic cooldown recovery (5 min) prevents permanent multi-day lockouts
 *   after temporary NO_FILL or offline drops.
 * - Adaptive Anchored Banners track pause/resume/destroy and retry on failure cleanly.
 * - Rewarded & Rewarded Interstitial ads bind unique nonces via ServerSideVerificationOptions,
 *   deduplicate callbacks via consumedRewardNonces, normalize verified completion to +1 eligible
 *   point, and settle callbacks strictly after full-screen dismissal or show error.
 */
public final class JoyEarnAdsController {

    private static final String TAG = "JoyEarnAdsController";
    private static final JoyEarnAdsController INSTANCE = new JoyEarnAdsController();

    public static final String FORMAT_BANNER = "banner";
    public static final String FORMAT_NATIVE = "native";
    public static final String FORMAT_INTERSTITIAL = "interstitial";
    public static final String FORMAT_REWARDED = "rewarded";
    public static final String FORMAT_REWARDED_INTERSTITIAL = "rewarded_interstitial";
    public static final String FORMAT_APP_OPEN = "app_open";

    public enum AdLifecycleState {
        NOT_INITIALIZED,
        LOADING,
        LOADED,
        SHOWING,
        DISMISSED,
        FAILED,
        RELOADING,
        RECOVERING
    }

    private static final class FormatDiagnosticState {
        String redactedUnitId = "unset";
        AdLifecycleState state = AdLifecycleState.NOT_INITIALIZED;
        long lastRequestAtMs = 0L;
        long lastLoadedAtMs = 0L;
        long lastShownAtMs = 0L;
        long lastErrorAtMs = 0L;
        long nextRetryAtMs = 0L;
        int retryCount = 0;
        int lastErrorCode = 0;
        String lastErrorDomain = "";
        String lastErrorMessage = "";
        String loadStatus = "not_initialized";
        String showStatus = "idle";
        String rewardVerificationStatus = "not_applicable";
    }

    private static final long FULLSCREEN_EXPIRATION_MS = 55L * 60L * 1000L; // 55 mins
    private static final long APP_OPEN_EXPIRATION_MS = 4L * 60L * 60L * 1000L; // 4 hours
    private static final long INTERSTITIAL_COOLDOWN_MS = 300L * 1000L; // 5 minutes
    private static final long APP_OPEN_COOLDOWN_MS = 14_400_000L; // 4 hours
    private static final int MAX_FULLSCREEN_ADS_PER_DAY = 4;
    private static final String PREFS_NAME = "joyearn_ads_prefs";
    private static final long RETRY_COOLDOWN_RESET_MS = 5L * 60L * 1000L; // Reset exhausted retries after 5 mins
    private static final long[] BACKOFF_DELAYS_MS = {5000L, 15000L, 45000L, 120000L};

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final AtomicBoolean isMobileAdsInitializeCalled = new AtomicBoolean(false);
    private final AtomicBoolean isSdkInitialized = new AtomicBoolean(false);
    private final AtomicBoolean isFullscreenAdShowing = new AtomicBoolean(false);

    private final AtomicBoolean isLoadingBanner = new AtomicBoolean(false);
    private final AtomicBoolean isLoadingNative = new AtomicBoolean(false);
    private final AtomicBoolean isLoadingAppOpen = new AtomicBoolean(false);
    private final AtomicBoolean isLoadingInterstitial = new AtomicBoolean(false);
    private final AtomicBoolean isLoadingRewarded = new AtomicBoolean(false);
    private final AtomicBoolean isLoadingRewardedInterstitial = new AtomicBoolean(false);

    private final Map<String, AdLifecycleState> formatStates = new ConcurrentHashMap<>();

    private int bannerRetryAttempt = 0;
    private int nativeRetryAttempt = 0;
    private int appOpenRetryAttempt = 0;
    private int interstitialRetryAttempt = 0;
    private int rewardedRetryAttempt = 0;
    private int rewardedInterstitialRetryAttempt = 0;

    private long bannerExhaustedAtMs = 0L;
    private long nativeExhaustedAtMs = 0L;
    private long appOpenExhaustedAtMs = 0L;
    private long interstitialExhaustedAtMs = 0L;
    private long rewardedExhaustedAtMs = 0L;
    private long rewardedInterstitialExhaustedAtMs = 0L;

    private long appOpenLoadedAtMs = 0L;
    private long interstitialLoadedAtMs = 0L;
    private long rewardedLoadedAtMs = 0L;
    private long rewardedInterstitialLoadedAtMs = 0L;

    private long lastInterstitialShownAtMs = 0L;
    private long lastAppOpenShownAtMs = 0L;
    private long lastFullscreenShownAtMs = 0L;
    private final AtomicBoolean isColdLaunchForegroundHandled = new AtomicBoolean(false);

    @Nullable
    private ConsentInformation consentInformation;
    @Nullable
    private AppOpenAd appOpenAd;
    @Nullable
    private InterstitialAd interstitialAd;
    @Nullable
    private RewardedAd rewardedAd;
    @Nullable
    private RewardedInterstitialAd rewardedInterstitialAd;
    @Nullable
    private NativeAd activeNativeAd;
    @Nullable
    private WeakReference<AdView> activeBannerViewRef;

    private final Set<String> consumedRewardNonces =
        Collections.synchronizedSet(new HashSet<>());
    private final Set<String> workflowBusyReasons =
        Collections.synchronizedSet(new HashSet<>());

    private static final Object RETRY_TOKEN = new Object();

    // Factual local SDK telemetry counters (never fabricated)
    private int totalRequests = 0;
    private int totalMatched = 0;
    private int totalLoaded = 0;
    private int totalImpressions = 0;
    private int totalClicks = 0;
    private int totalNoFill = 0;
    private int totalLoadErrors = 0;
    private int totalShowErrors = 0;
    @Nullable
    private String lastAdErrorFormat = null;
    @Nullable
    private String lastAdErrorDomain = null;
    @Nullable
    private String lastAdErrorMessage = null;
    private int lastAdErrorCode = 0;
    private long lastAdErrorTimestamp = 0L;

    private final Map<String, FormatDiagnosticState> formatDiagnostics = new ConcurrentHashMap<>();

    private static String redactUnitId(@Nullable String unitId) {
        if (unitId == null || unitId.isEmpty()) return "unset";
        if (unitId.length() <= 6) return "*****";
        return "*****" + unitId.substring(unitId.length() - 6);
    }

    @NonNull
    private FormatDiagnosticState getOrCreateDiag(@NonNull String format) {
        FormatDiagnosticState diag = formatDiagnostics.get(format);
        if (diag == null) {
            diag = new FormatDiagnosticState();
            formatDiagnostics.put(format, diag);
        }
        return diag;
    }

    private JoyEarnAdsController() {
        initFormatDiag(FORMAT_BANNER, BuildConfig.ADMOB_BANNER_UNIT_ID, "not_applicable");
        initFormatDiag(FORMAT_NATIVE, BuildConfig.ADMOB_NATIVE_UNIT_ID, "not_applicable");
        initFormatDiag(FORMAT_INTERSTITIAL, BuildConfig.ADMOB_INTERSTITIAL_UNIT_ID, "not_applicable");
        initFormatDiag(FORMAT_REWARDED, BuildConfig.ADMOB_REWARDED_UNIT_ID, "awaiting_sdk_reward");
        initFormatDiag(FORMAT_REWARDED_INTERSTITIAL, BuildConfig.ADMOB_REWARDED_INTERSTITIAL_UNIT_ID, "awaiting_sdk_reward");
        initFormatDiag(FORMAT_APP_OPEN, BuildConfig.ADMOB_APP_OPEN_UNIT_ID, "not_applicable");
    }

    private void initFormatDiag(@NonNull String format, @Nullable String unitId, @NonNull String rewardStatus) {
        formatStates.put(format, AdLifecycleState.NOT_INITIALIZED);
        FormatDiagnosticState diag = getOrCreateDiag(format);
        diag.redactedUnitId = redactUnitId(unitId);
        diag.rewardVerificationStatus = rewardStatus;
    }

    public static JoyEarnAdsController getInstance() {
        return INSTANCE;
    }

    @NonNull
    public AdLifecycleState getFormatState(@NonNull String format) {
        AdLifecycleState state = formatStates.get(format);
        return state != null ? state : AdLifecycleState.NOT_INITIALIZED;
    }

    private void transitionFormatState(@NonNull String format, @NonNull AdLifecycleState next) {
        AdLifecycleState current = getFormatState(format);
        if (next == AdLifecycleState.SHOWING && current != AdLifecycleState.LOADED) {
            Log.w(TAG, "Blocked invalid transition " + format + ": " + current + " -> SHOWING");
            return;
        }
        formatStates.put(format, next);
        FormatDiagnosticState diag = getOrCreateDiag(format);
        diag.state = next;
        long now = System.currentTimeMillis();
        if (next == AdLifecycleState.LOADING) {
            diag.lastRequestAtMs = now;
            diag.loadStatus = "loading";
        } else if (next == AdLifecycleState.LOADED) {
            diag.lastLoadedAtMs = now;
            diag.nextRetryAtMs = 0L;
            diag.retryCount = 0;
            diag.loadStatus = "loaded";
        } else if (next == AdLifecycleState.SHOWING) {
            diag.lastShownAtMs = now;
            diag.showStatus = "showing";
        } else if (next == AdLifecycleState.DISMISSED) {
            diag.showStatus = "dismissed";
        } else if (next == AdLifecycleState.RELOADING || next == AdLifecycleState.RECOVERING) {
            diag.loadStatus = next.name().toLowerCase();
        }
    }

    public void setWorkflowBusy(@NonNull String reason, boolean busy) {
        if (busy) {
            workflowBusyReasons.add(reason);
        } else {
            workflowBusyReasons.remove(reason);
        }
    }

    public boolean isWorkflowBusy() {
        return !workflowBusyReasons.isEmpty();
    }

    public interface ConsentCallback {
        void onConsentFlowComplete(boolean canRequestAds, @Nullable String errorMessage);
    }

    public interface InterstitialShowCallback {
        void onDismissed();

        default void onFailedToShow(@NonNull String errorCode, @NonNull String errorMessage, @NonNull String errorDomain) {
            onDismissed();
        }
    }

    public interface NonCashPerkCallback {
        void onPerkUnlocked(@NonNull String perkType, int amount, @NonNull String rewardTxId);

        void onAdClosed();

        default void onAdFailedToShow(@NonNull String errorCode, @NonNull String errorMessage, @NonNull String errorDomain) {
            onAdClosed();
        }
    }

    /**
     * Runs Google UMP consent update, presents consent form if required,
     * and initializes Google Mobile Ads SDK once consent permits.
     */
    public void gatherConsentAndInitialize(@NonNull Activity activity, @Nullable ConsentCallback callback) {
        Context appContext = activity.getApplicationContext();
        consentInformation = UserMessagingPlatform.getConsentInformation(activity);

        ConsentRequestParameters params = new ConsentRequestParameters.Builder()
            .setTagForUnderAgeOfConsent(false)
            .build();

        consentInformation.requestConsentInfoUpdate(
            activity,
            params,
            () -> {
                if (activity.isFinishing() || activity.isDestroyed()) {
                    if (callback != null) {
                        callback.onConsentFlowComplete(canRequestAds(), "Activity no longer active for UMP form");
                    }
                    return;
                }
                UserMessagingPlatform.loadAndShowConsentFormIfRequired(
                    activity,
                    formError -> {
                        if (formError != null) {
                            Log.w(TAG, "UMP consent form notice (" + formError.getErrorCode() + "): " + formError.getMessage());
                        }
                        boolean canRequest = canRequestAds();
                        if (canRequest) {
                            initializeMobileAdsOnce(appContext);
                        }
                        if (callback != null) {
                            callback.onConsentFlowComplete(
                                canRequest,
                                formError != null ? formError.getMessage() : null
                            );
                        }
                    }
                );
            },
            requestError -> {
                Log.w(TAG, "UMP consent info update notice (" + requestError.getErrorCode() + "): " + requestError.getMessage());
                boolean canRequest = canRequestAds();
                if (canRequest) {
                    initializeMobileAdsOnce(appContext);
                }
                if (callback != null) {
                    callback.onConsentFlowComplete(canRequest, requestError.getMessage());
                }
            }
        );

        // Returning users who already have valid consent initialize immediately
        if (canRequestAds()) {
            initializeMobileAdsOnce(appContext);
        }
    }

    public boolean isPrivacyOptionsRequired() {
        return consentInformation != null
            && consentInformation.getPrivacyOptionsRequirementStatus()
                == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
    }

    public void showPrivacyOptionsForm(@NonNull Activity activity) {
        if (activity.isFinishing() || activity.isDestroyed()) {
            return;
        }
        UserMessagingPlatform.showPrivacyOptionsForm(
            activity,
            formError -> {
                if (formError != null) {
                    Log.w(TAG, "UMP privacy options form error: " + formError.getMessage());
                }
            }
        );
    }

    public void initializeMobileAdsOnce(@NonNull Context appContext) {
        if (!canRequestAds()) {
            Log.w(TAG, "UMP consent not satisfied (canRequestAds=false). Blocking MobileAds.initialize().");
            return;
        }
        if (BuildConfig.ADMOB_APP_ID == null || BuildConfig.ADMOB_APP_ID.isEmpty()) {
            Log.e(TAG, "AdMob App ID is empty. Skipping MobileAds.initialize().");
            return;
        }
        if (isMobileAdsInitializeCalled.getAndSet(true)) {
            if (isSdkInitialized.get()) {
                preloadAllFormats(appContext);
            }
            return;
        }
        MobileAds.initialize(appContext, initializationStatus -> {
            isSdkInitialized.set(true);
            Log.i(TAG, "Google Mobile Ads SDK initialized. TestMode=" + BuildConfig.IS_ADMOB_TEST_MODE);
            preloadAllFormats(appContext);
        });
    }

    private void resetExhaustedRetriesIfCooledDown(long now) {
        if (appOpenRetryAttempt >= BACKOFF_DELAYS_MS.length && (now - appOpenExhaustedAtMs) >= RETRY_COOLDOWN_RESET_MS) {
            appOpenRetryAttempt = 0;
            appOpenExhaustedAtMs = 0L;
            if (getFormatState(FORMAT_APP_OPEN) == AdLifecycleState.FAILED) {
                transitionFormatState(FORMAT_APP_OPEN, AdLifecycleState.RECOVERING);
                transitionFormatState(FORMAT_APP_OPEN, AdLifecycleState.RELOADING);
            }
        }
        if (interstitialRetryAttempt >= BACKOFF_DELAYS_MS.length && (now - interstitialExhaustedAtMs) >= RETRY_COOLDOWN_RESET_MS) {
            interstitialRetryAttempt = 0;
            interstitialExhaustedAtMs = 0L;
            if (getFormatState(FORMAT_INTERSTITIAL) == AdLifecycleState.FAILED) {
                transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.RECOVERING);
                transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.RELOADING);
            }
        }
        if (rewardedRetryAttempt >= BACKOFF_DELAYS_MS.length && (now - rewardedExhaustedAtMs) >= RETRY_COOLDOWN_RESET_MS) {
            rewardedRetryAttempt = 0;
            rewardedExhaustedAtMs = 0L;
            if (getFormatState(FORMAT_REWARDED) == AdLifecycleState.FAILED) {
                transitionFormatState(FORMAT_REWARDED, AdLifecycleState.RECOVERING);
                transitionFormatState(FORMAT_REWARDED, AdLifecycleState.RELOADING);
            }
        }
        if (rewardedInterstitialRetryAttempt >= BACKOFF_DELAYS_MS.length && (now - rewardedInterstitialExhaustedAtMs) >= RETRY_COOLDOWN_RESET_MS) {
            rewardedInterstitialRetryAttempt = 0;
            rewardedInterstitialExhaustedAtMs = 0L;
            if (getFormatState(FORMAT_REWARDED_INTERSTITIAL) == AdLifecycleState.FAILED) {
                transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.RECOVERING);
                transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.RELOADING);
            }
        }
        if (bannerRetryAttempt >= BACKOFF_DELAYS_MS.length && (now - bannerExhaustedAtMs) >= RETRY_COOLDOWN_RESET_MS) {
            bannerRetryAttempt = 0;
            bannerExhaustedAtMs = 0L;
            if (getFormatState(FORMAT_BANNER) == AdLifecycleState.FAILED) {
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.RECOVERING);
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.RELOADING);
            }
        }
        if (nativeRetryAttempt >= BACKOFF_DELAYS_MS.length && (now - nativeExhaustedAtMs) >= RETRY_COOLDOWN_RESET_MS) {
            nativeRetryAttempt = 0;
            nativeExhaustedAtMs = 0L;
            if (getFormatState(FORMAT_NATIVE) == AdLifecycleState.FAILED) {
                transitionFormatState(FORMAT_NATIVE, AdLifecycleState.RECOVERING);
                transitionFormatState(FORMAT_NATIVE, AdLifecycleState.RELOADING);
            }
        }
    }

    public void preloadAllFormats(@NonNull Context context) {
        Context appContext = context.getApplicationContext();
        if (!canRequestAds() || !isNetworkAvailable(appContext)) {
            return;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(appContext);
            return;
        }
        resetExhaustedRetriesIfCooledDown(System.currentTimeMillis());
        preloadAppOpen(appContext);
        preloadInterstitial(appContext);
        preloadRewarded(appContext);
        preloadRewardedInterstitial(appContext);
    }

    public void onNetworkAvailable(@NonNull Context appContext) {
        mainHandler.removeCallbacksAndMessages(RETRY_TOKEN);
        bannerRetryAttempt = 0;
        nativeRetryAttempt = 0;
        appOpenRetryAttempt = 0;
        interstitialRetryAttempt = 0;
        rewardedRetryAttempt = 0;
        rewardedInterstitialRetryAttempt = 0;
        bannerExhaustedAtMs = 0L;
        nativeExhaustedAtMs = 0L;
        appOpenExhaustedAtMs = 0L;
        interstitialExhaustedAtMs = 0L;
        rewardedExhaustedAtMs = 0L;
        rewardedInterstitialExhaustedAtMs = 0L;

        if (canRequestAds()) {
            if (!isSdkInitialized.get()) {
                initializeMobileAdsOnce(appContext);
            } else {
                preloadAllFormats(appContext);
            }
        }
    }

    private SharedPreferences getAdsPrefs(@NonNull Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    private void hydrateCooldownsFromPrefs(@NonNull Context context) {
        SharedPreferences prefs = getAdsPrefs(context);
        long savedAppOpen = prefs.getLong("last_app_open_shown_ms", 0L);
        long savedInterstitial = prefs.getLong("last_interstitial_shown_ms", 0L);
        long savedFullscreen = prefs.getLong("last_fullscreen_shown_ms", 0L);
        if (savedAppOpen > lastAppOpenShownAtMs) lastAppOpenShownAtMs = savedAppOpen;
        if (savedInterstitial > lastInterstitialShownAtMs) lastInterstitialShownAtMs = savedInterstitial;
        if (savedFullscreen > lastFullscreenShownAtMs) lastFullscreenShownAtMs = savedFullscreen;
    }

    private int getFullscreenCountToday(@NonNull Context context) {
        SharedPreferences prefs = getAdsPrefs(context);
        String todayKey = new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(new java.util.Date());
        String savedDate = prefs.getString("fullscreen_date", "");
        if (!todayKey.equals(savedDate)) {
            return 0;
        }
        return prefs.getInt("fullscreen_count", 0);
    }

    private void recordFullscreenAdShownInPrefs(@NonNull Context context, @NonNull String formatKey) {
        long now = System.currentTimeMillis();
        lastFullscreenShownAtMs = now;
        if (FORMAT_APP_OPEN.equals(formatKey)) {
            lastAppOpenShownAtMs = now;
        } else if (FORMAT_INTERSTITIAL.equals(formatKey)) {
            lastInterstitialShownAtMs = now;
        }
        SharedPreferences prefs = getAdsPrefs(context);
        String todayKey = new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(new java.util.Date());
        int currentCount = getFullscreenCountToday(context);
        SharedPreferences.Editor editor = prefs.edit()
            .putString("fullscreen_date", todayKey)
            .putInt("fullscreen_count", currentCount + 1)
            .putLong("last_fullscreen_shown_ms", now);
        if (FORMAT_APP_OPEN.equals(formatKey)) {
            editor.putLong("last_app_open_shown_ms", now);
        } else if (FORMAT_INTERSTITIAL.equals(formatKey)) {
            editor.putLong("last_interstitial_shown_ms", now);
        }
        editor.apply();
    }

    public void onAppForegrounded(@Nullable Activity currentActivity) {
        if (currentActivity == null || currentActivity.isFinishing() || currentActivity.isDestroyed()) {
            return;
        }
        Context appContext = currentActivity.getApplicationContext();
        hydrateCooldownsFromPrefs(appContext);
        if (!canRequestAds() || !isNetworkAvailable(appContext)) {
            return;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(appContext);
            return;
        }
        resetExhaustedRetriesIfCooledDown(System.currentTimeMillis());
        // Skip forced App Open ad on initial cold launch so user lands directly in learning hub
        if (isColdLaunchForegroundHandled.compareAndSet(false, true)) {
            preloadAllFormats(appContext);
            return;
        }
        // Never interrupt active Camera, Upload, Wallet, or Checkout workflows with App Open Ad
        if (currentActivity instanceof NativeCameraActivity || isWorkflowBusy()) {
            preloadAllFormats(appContext);
            return;
        }
        showAppOpenIfAvailable(currentActivity, null);
        preloadAllFormats(appContext);
    }

    public boolean canRequestAds() {
        return consentInformation != null && consentInformation.canRequestAds();
    }

    public boolean isNetworkAvailable(@NonNull Context context) {
        ConnectivityManager cm = (ConnectivityManager) context.getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Network network = cm.getActiveNetwork();
            if (network == null) return false;
            NetworkCapabilities caps = cm.getNetworkCapabilities(network);
            return caps != null && (
                caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
                caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
                caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)
            );
        }
        return true;
    }

    private boolean isFresh(long loadedAtMs, long ttlMs) {
        return loadedAtMs > 0L && (System.currentTimeMillis() - loadedAtMs) < ttlMs;
    }

    private String toCanonicalFormatKey(@NonNull String formatLabel) {
        switch (formatLabel) {
            case "Banner":
                return FORMAT_BANNER;
            case "Native":
                return FORMAT_NATIVE;
            case "Interstitial":
                return FORMAT_INTERSTITIAL;
            case "Rewarded":
                return FORMAT_REWARDED;
            case "RewardedInterstitial":
                return FORMAT_REWARDED_INTERSTITIAL;
            case "AppOpen":
                return FORMAT_APP_OPEN;
            default:
                return formatLabel.toLowerCase();
        }
    }

    private void recordLoadError(@NonNull String format, @NonNull LoadAdError loadAdError) {
        int code = loadAdError.getCode();
        String domain = loadAdError.getDomain() != null ? loadAdError.getDomain() : "com.google.android.gms.ads";
        long now = System.currentTimeMillis();
        lastAdErrorFormat = format;
        lastAdErrorCode = code;
        lastAdErrorDomain = domain;
        lastAdErrorTimestamp = now;
        lastAdErrorMessage = format + " (" + code + "): " + loadAdError.getMessage();
        if (code == AdRequest.ERROR_CODE_NO_FILL) {
            totalNoFill++;
        } else {
            totalLoadErrors++;
        }
        FormatDiagnosticState diag = getOrCreateDiag(toCanonicalFormatKey(format));
        diag.lastErrorAtMs = now;
        diag.lastErrorCode = code;
        diag.lastErrorDomain = domain;
        diag.lastErrorMessage = loadAdError.getMessage() != null ? loadAdError.getMessage() : "";
        diag.loadStatus = code == AdRequest.ERROR_CODE_NO_FILL ? "no_fill" : "load_failed_" + code;
        Log.w(TAG, lastAdErrorMessage + " | domain=" + domain + " | appVersion=" + BuildConfig.VERSION_NAME);
    }

    private void recordShowError(@NonNull String format, @NonNull AdError adError) {
        int code = adError.getCode();
        String domain = adError.getDomain() != null ? adError.getDomain() : "com.google.android.gms.ads";
        long now = System.currentTimeMillis();
        totalShowErrors++;
        lastAdErrorFormat = format;
        lastAdErrorCode = code;
        lastAdErrorDomain = domain;
        lastAdErrorTimestamp = now;
        lastAdErrorMessage = format + "Show (" + code + "): " + adError.getMessage();
        FormatDiagnosticState diag = getOrCreateDiag(toCanonicalFormatKey(format));
        diag.lastErrorAtMs = now;
        diag.lastErrorCode = code;
        diag.lastErrorDomain = domain;
        diag.lastErrorMessage = adError.getMessage() != null ? adError.getMessage() : "";
        diag.showStatus = "show_failed_" + code;
        Log.w(TAG, lastAdErrorMessage + " | domain=" + domain + " | appVersion=" + BuildConfig.VERSION_NAME);
    }

    // ------------------------------------------------------------------------
    // 1. ADAPTIVE ANCHORED BANNER AD (Lifecycle-managed + Retry Recovery)
    // ------------------------------------------------------------------------
    @Nullable
    public AdView attachAdaptiveBannerAd(@NonNull Activity activity, @NonNull ViewGroup container) {
        if (!canRequestAds() || BuildConfig.ADMOB_BANNER_UNIT_ID.isEmpty()) {
            return null;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(activity.getApplicationContext());
        }
        if (container.getChildCount() > 0 && container.getChildAt(0) instanceof AdView) {
            AdView existing = (AdView) container.getChildAt(0);
            activeBannerViewRef = new WeakReference<>(existing);
            return existing;
        }
        if (!isLoadingBanner.compareAndSet(false, true)) {
            return activeBannerViewRef != null ? activeBannerViewRef.get() : null;
        }

        DisplayMetrics outMetrics = activity.getResources().getDisplayMetrics();
        int widthPixels = container.getWidth() > 0 ? container.getWidth() : outMetrics.widthPixels;
        int adWidthDp = Math.max(320, (int) (widthPixels / outMetrics.density));
        AdSize adaptiveSize = AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(activity, adWidthDp);

        AdView adView = new AdView(activity);
        adView.setAdUnitId(BuildConfig.ADMOB_BANNER_UNIT_ID);
        adView.setAdSize(adaptiveSize);
        activeBannerViewRef = new WeakReference<>(adView);

        adView.setAdListener(new AdListener() {
            @Override
            public void onAdLoaded() {
                isLoadingBanner.set(false);
                bannerRetryAttempt = 0;
                bannerExhaustedAtMs = 0L;
                totalMatched++;
                totalLoaded++;
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.LOADED);
            }

            @Override
            public void onAdImpression() {
                totalImpressions++;
            }

            @Override
            public void onAdClicked() {
                totalClicks++;
            }

            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                isLoadingBanner.set(false);
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.FAILED);
                recordLoadError("Banner", loadAdError);
                int attempt = bannerRetryAttempt++;
                if (attempt >= BACKOFF_DELAYS_MS.length) {
                    bannerExhaustedAtMs = System.currentTimeMillis();
                } else {
                    scheduleBackoffRetry(attempt, () -> {
                        AdView current = activeBannerViewRef != null ? activeBannerViewRef.get() : null;
                        if (current != null && current.getParent() != null
                            && !activity.isFinishing() && !activity.isDestroyed()
                            && canRequestAds() && isNetworkAvailable(activity.getApplicationContext())) {
                            transitionFormatState(FORMAT_BANNER, AdLifecycleState.RELOADING);
                            totalRequests++;
                            transitionFormatState(FORMAT_BANNER, AdLifecycleState.LOADING);
                            current.loadAd(new AdRequest.Builder().build());
                        }
                    });
                }
            }
        });
        container.removeAllViews();
        container.addView(adView);
        transitionFormatState(FORMAT_BANNER, AdLifecycleState.LOADING);
        totalRequests++;
        adView.loadAd(new AdRequest.Builder().build());
        return adView;
    }

    // Backward-compatible alias
    @Nullable
    public AdView attachBannerAd(@NonNull Activity activity, @NonNull ViewGroup container) {
        return attachAdaptiveBannerAd(activity, container);
    }

    public void pauseBanners() {
        AdView adView = activeBannerViewRef != null ? activeBannerViewRef.get() : null;
        if (adView != null) {
            adView.pause();
        }
    }

    public void resumeBanners() {
        AdView adView = activeBannerViewRef != null ? activeBannerViewRef.get() : null;
        if (adView != null) {
            adView.resume();
        }
    }

    public void destroyBanner() {
        AdView adView = activeBannerViewRef != null ? activeBannerViewRef.get() : null;
        if (adView != null) {
            if (adView.getParent() instanceof ViewGroup) {
                ((ViewGroup) adView.getParent()).removeView(adView);
            }
            adView.destroy();
            activeBannerViewRef = null;
        }
        isLoadingBanner.set(false);
        transitionFormatState(FORMAT_BANNER, AdLifecycleState.DISMISSED);
    }

    // ------------------------------------------------------------------------
    // 2. APP OPEN AD (4-hour expiration + foreground auto-reload)
    // ------------------------------------------------------------------------
    public void preloadAppOpen(@NonNull Context context) {
        Context appContext = context.getApplicationContext();
        if (!canRequestAds() || BuildConfig.ADMOB_APP_OPEN_UNIT_ID.isEmpty() || !isNetworkAvailable(appContext)) {
            return;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(appContext);
            return;
        }
        if (appOpenAd != null && isFresh(appOpenLoadedAtMs, APP_OPEN_EXPIRATION_MS)) {
            return;
        }
        appOpenAd = null;
        if (appOpenRetryAttempt >= BACKOFF_DELAYS_MS.length) {
            return;
        }
        if (!isLoadingAppOpen.compareAndSet(false, true)) {
            return;
        }
        transitionFormatState(FORMAT_APP_OPEN, AdLifecycleState.LOADING);
        totalRequests++;
        AppOpenAd.load(
            appContext,
            BuildConfig.ADMOB_APP_OPEN_UNIT_ID,
            new AdRequest.Builder().build(),
            new AppOpenAd.AppOpenAdLoadCallback() {
                @Override
                public void onAdLoaded(@NonNull AppOpenAd ad) {
                    appOpenAd = ad;
                    appOpenLoadedAtMs = System.currentTimeMillis();
                    appOpenRetryAttempt = 0;
                    appOpenExhaustedAtMs = 0L;
                    isLoadingAppOpen.set(false);
                    totalMatched++;
                    totalLoaded++;
                    transitionFormatState(FORMAT_APP_OPEN, AdLifecycleState.LOADED);
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    appOpenAd = null;
                    isLoadingAppOpen.set(false);
                    transitionFormatState(FORMAT_APP_OPEN, AdLifecycleState.FAILED);
                    recordLoadError("AppOpen", loadAdError);
                    int attempt = appOpenRetryAttempt++;
                    if (attempt >= BACKOFF_DELAYS_MS.length) {
                        appOpenExhaustedAtMs = System.currentTimeMillis();
                    } else {
                        scheduleBackoffRetry(attempt, () -> preloadAppOpen(appContext));
                    }
                }
            }
        );
    }

    public boolean showAppOpenIfAvailable(@NonNull Activity activity, @Nullable Runnable onComplete) {
        Context appContext = activity.getApplicationContext();
        hydrateCooldownsFromPrefs(appContext);
        if (activity instanceof NativeCameraActivity || isWorkflowBusy()) {
            if (onComplete != null) onComplete.run();
            return false;
        }
        long now = System.currentTimeMillis();
        if ((now - lastAppOpenShownAtMs) < APP_OPEN_COOLDOWN_MS
            || (now - lastFullscreenShownAtMs) < INTERSTITIAL_COOLDOWN_MS
            || getFullscreenCountToday(appContext) >= MAX_FULLSCREEN_ADS_PER_DAY) {
            if (onComplete != null) onComplete.run();
            return false;
        }
        if (appOpenAd == null || !isFresh(appOpenLoadedAtMs, APP_OPEN_EXPIRATION_MS)) {
            appOpenAd = null;
            preloadAppOpen(appContext);
            if (onComplete != null) onComplete.run();
            return false;
        }
        if (!isFullscreenAdShowing.compareAndSet(false, true)) {
            if (onComplete != null) onComplete.run();
            return false;
        }

        AppOpenAd adToShow = appOpenAd;
        appOpenAd = null;
        transitionFormatState(FORMAT_APP_OPEN, AdLifecycleState.SHOWING);
        adToShow.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdShowedFullScreenContent() {
                recordFullscreenAdShownInPrefs(appContext, FORMAT_APP_OPEN);
            }

            @Override
            public void onAdImpression() {
                totalImpressions++;
            }

            @Override
            public void onAdClicked() {
                totalClicks++;
            }

            @Override
            public void onAdDismissedFullScreenContent() {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_APP_OPEN, AdLifecycleState.DISMISSED);
                transitionFormatState(FORMAT_APP_OPEN, AdLifecycleState.RELOADING);
                preloadAppOpen(activity.getApplicationContext());
                if (onComplete != null) onComplete.run();
            }

            @Override
            public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_APP_OPEN, AdLifecycleState.FAILED);
                recordShowError("AppOpen", adError);
                preloadAppOpen(activity.getApplicationContext());
                if (onComplete != null) onComplete.run();
            }
        });
        adToShow.show(activity);
        return true;
    }

    // ------------------------------------------------------------------------
    // 3. INTERSTITIAL AD (55-min expiration + backoff + reload on show failure)
    // ------------------------------------------------------------------------
    public void preloadInterstitial(@NonNull Context context) {
        Context appContext = context.getApplicationContext();
        if (!canRequestAds() || BuildConfig.ADMOB_INTERSTITIAL_UNIT_ID.isEmpty() || !isNetworkAvailable(appContext)) {
            return;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(appContext);
            return;
        }
        if (interstitialAd != null && isFresh(interstitialLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            return;
        }
        interstitialAd = null;
        if (interstitialRetryAttempt >= BACKOFF_DELAYS_MS.length) {
            return;
        }
        if (!isLoadingInterstitial.compareAndSet(false, true)) {
            return;
        }
        transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.LOADING);
        totalRequests++;
        InterstitialAd.load(
            appContext,
            BuildConfig.ADMOB_INTERSTITIAL_UNIT_ID,
            new AdRequest.Builder().build(),
            new InterstitialAdLoadCallback() {
                @Override
                public void onAdLoaded(@NonNull InterstitialAd ad) {
                    interstitialAd = ad;
                    interstitialLoadedAtMs = System.currentTimeMillis();
                    interstitialRetryAttempt = 0;
                    interstitialExhaustedAtMs = 0L;
                    isLoadingInterstitial.set(false);
                    totalMatched++;
                    totalLoaded++;
                    transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.LOADED);
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    interstitialAd = null;
                    isLoadingInterstitial.set(false);
                    transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.FAILED);
                    recordLoadError("Interstitial", loadAdError);
                    int attempt = interstitialRetryAttempt++;
                    if (attempt >= BACKOFF_DELAYS_MS.length) {
                        interstitialExhaustedAtMs = System.currentTimeMillis();
                    } else {
                        scheduleBackoffRetry(attempt, () -> preloadInterstitial(appContext));
                    }
                }
            }
        );
    }

    public boolean showInterstitial(@NonNull Activity activity, @Nullable Runnable onDismissed) {
        return showInterstitial(activity, new InterstitialShowCallback() {
            @Override
            public void onDismissed() {
                if (onDismissed != null) onDismissed.run();
            }
        });
    }

    public boolean showInterstitial(@NonNull Activity activity, @NonNull InterstitialShowCallback callback) {
        Context appContext = activity.getApplicationContext();
        hydrateCooldownsFromPrefs(appContext);
        if (activity instanceof NativeCameraActivity || isWorkflowBusy()) {
            return false;
        }
        long now = System.currentTimeMillis();
        if ((now - lastInterstitialShownAtMs) < INTERSTITIAL_COOLDOWN_MS
            || (now - lastFullscreenShownAtMs) < INTERSTITIAL_COOLDOWN_MS
            || getFullscreenCountToday(appContext) >= MAX_FULLSCREEN_ADS_PER_DAY) {
            return false;
        }
        if (interstitialAd == null || !isFresh(interstitialLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            interstitialAd = null;
            preloadInterstitial(appContext);
            return false;
        }
        if (!isFullscreenAdShowing.compareAndSet(false, true)) {
            return false;
        }

        InterstitialAd adToShow = interstitialAd;
        interstitialAd = null;
        transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.SHOWING);
        adToShow.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdShowedFullScreenContent() {
                recordFullscreenAdShownInPrefs(appContext, FORMAT_INTERSTITIAL);
            }

            @Override
            public void onAdImpression() {
                totalImpressions++;
            }

            @Override
            public void onAdClicked() {
                totalClicks++;
            }

            @Override
            public void onAdDismissedFullScreenContent() {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.DISMISSED);
                transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.RELOADING);
                preloadInterstitial(activity.getApplicationContext());
                callback.onDismissed();
            }

            @Override
            public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.FAILED);
                recordShowError("Interstitial", adError);
                preloadInterstitial(activity.getApplicationContext());
                callback.onFailedToShow(
                    String.valueOf(adError.getCode()),
                    adError.getMessage(),
                    adError.getDomain()
                );
            }
        });
        adToShow.show(activity);
        return true;
    }

    // ------------------------------------------------------------------------
    // 4. REWARDED VIDEO AD (SSV Nonce + Non-Duplicate Protection)
    // ------------------------------------------------------------------------
    public void preloadRewarded(@NonNull Context context) {
        Context appContext = context.getApplicationContext();
        if (!canRequestAds() || BuildConfig.ADMOB_REWARDED_UNIT_ID.isEmpty() || !isNetworkAvailable(appContext)) {
            return;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(appContext);
            return;
        }
        if (rewardedAd != null && isFresh(rewardedLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            return;
        }
        rewardedAd = null;
        if (rewardedRetryAttempt >= BACKOFF_DELAYS_MS.length) {
            return;
        }
        if (!isLoadingRewarded.compareAndSet(false, true)) {
            return;
        }
        transitionFormatState(FORMAT_REWARDED, AdLifecycleState.LOADING);
        totalRequests++;
        RewardedAd.load(
            appContext,
            BuildConfig.ADMOB_REWARDED_UNIT_ID,
            new AdRequest.Builder().build(),
            new RewardedAdLoadCallback() {
                @Override
                public void onAdLoaded(@NonNull RewardedAd ad) {
                    rewardedAd = ad;
                    rewardedLoadedAtMs = System.currentTimeMillis();
                    rewardedRetryAttempt = 0;
                    rewardedExhaustedAtMs = 0L;
                    isLoadingRewarded.set(false);
                    totalMatched++;
                    totalLoaded++;
                    transitionFormatState(FORMAT_REWARDED, AdLifecycleState.LOADED);
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    rewardedAd = null;
                    isLoadingRewarded.set(false);
                    transitionFormatState(FORMAT_REWARDED, AdLifecycleState.FAILED);
                    recordLoadError("Rewarded", loadAdError);
                    int attempt = rewardedRetryAttempt++;
                    if (attempt >= BACKOFF_DELAYS_MS.length) {
                        rewardedExhaustedAtMs = System.currentTimeMillis();
                    } else {
                        scheduleBackoffRetry(attempt, () -> preloadRewarded(appContext));
                    }
                }
            }
        );
    }

    /**
     * Shows a rewarded ad and unlocks strictly +1 Eligible Point upon Google SDK
     * onUserEarnedReward completion (deduplicated by nonce & settled on dismissal).
     */
    public boolean showRewardedForInAppPerk(
        @NonNull Activity activity,
        @NonNull String rewardNonce,
        @NonNull NonCashPerkCallback callback
    ) {
        if (consumedRewardNonces.contains(rewardNonce)) {
            return false;
        }
        if (rewardedAd == null || !isFresh(rewardedLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            rewardedAd = null;
            preloadRewarded(activity.getApplicationContext());
            return false;
        }
        if (!isFullscreenAdShowing.compareAndSet(false, true)) {
            return false;
        }

        RewardedAd adToShow = rewardedAd;
        rewardedAd = null;
        transitionFormatState(FORMAT_REWARDED, AdLifecycleState.SHOWING);
        ServerSideVerificationOptions ssv = new ServerSideVerificationOptions.Builder()
            .setCustomData(rewardNonce)
            .build();
        adToShow.setServerSideVerificationOptions(ssv);

        adToShow.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdImpression() {
                totalImpressions++;
            }

            @Override
            public void onAdClicked() {
                totalClicks++;
            }

            @Override
            public void onAdDismissedFullScreenContent() {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_REWARDED, AdLifecycleState.DISMISSED);
                transitionFormatState(FORMAT_REWARDED, AdLifecycleState.RELOADING);
                preloadRewarded(activity.getApplicationContext());
                callback.onAdClosed();
            }

            @Override
            public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_REWARDED, AdLifecycleState.FAILED);
                recordShowError("Rewarded", adError);
                preloadRewarded(activity.getApplicationContext());
                callback.onAdFailedToShow(
                    String.valueOf(adError.getCode()),
                    adError.getMessage(),
                    adError.getDomain()
                );
            }
        });
        adToShow.show(activity, rewardItem -> {
            if ((rewardItem.getAmount() > 0 || rewardItem.getType() != null)
                && consumedRewardNonces.add(rewardNonce)) {
                getOrCreateDiag(FORMAT_REWARDED).rewardVerificationStatus = "sdk_verified_nonce";
                callback.onPerkUnlocked("eligible_reward_point", 1, rewardNonce);
            }
        });
        return true;
    }

    public boolean showRewardedForInAppPerk(@NonNull Activity activity, @NonNull NonCashPerkCallback callback) {
        return showRewardedForInAppPerk(activity, "rew_" + UUID.randomUUID(), callback);
    }

    // ------------------------------------------------------------------------
    // 5. REWARDED INTERSTITIAL AD
    // ------------------------------------------------------------------------
    public void preloadRewardedInterstitial(@NonNull Context context) {
        Context appContext = context.getApplicationContext();
        if (!canRequestAds()
            || BuildConfig.ADMOB_REWARDED_INTERSTITIAL_UNIT_ID.isEmpty()
            || !isNetworkAvailable(appContext)) {
            return;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(appContext);
            return;
        }
        if (rewardedInterstitialAd != null && isFresh(rewardedInterstitialLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            return;
        }
        rewardedInterstitialAd = null;
        if (rewardedInterstitialRetryAttempt >= BACKOFF_DELAYS_MS.length) {
            return;
        }
        if (!isLoadingRewardedInterstitial.compareAndSet(false, true)) {
            return;
        }
        transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.LOADING);
        totalRequests++;
        RewardedInterstitialAd.load(
            appContext,
            BuildConfig.ADMOB_REWARDED_INTERSTITIAL_UNIT_ID,
            new AdRequest.Builder().build(),
            new RewardedInterstitialAdLoadCallback() {
                @Override
                public void onAdLoaded(@NonNull RewardedInterstitialAd ad) {
                    rewardedInterstitialAd = ad;
                    rewardedInterstitialLoadedAtMs = System.currentTimeMillis();
                    rewardedInterstitialRetryAttempt = 0;
                    rewardedInterstitialExhaustedAtMs = 0L;
                    isLoadingRewardedInterstitial.set(false);
                    totalMatched++;
                    totalLoaded++;
                    transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.LOADED);
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    rewardedInterstitialAd = null;
                    isLoadingRewardedInterstitial.set(false);
                    transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.FAILED);
                    recordLoadError("RewardedInterstitial", loadAdError);
                    int attempt = rewardedInterstitialRetryAttempt++;
                    if (attempt >= BACKOFF_DELAYS_MS.length) {
                        rewardedInterstitialExhaustedAtMs = System.currentTimeMillis();
                    } else {
                        scheduleBackoffRetry(attempt, () -> preloadRewardedInterstitial(appContext));
                    }
                }
            }
        );
    }

    public boolean showRewardedInterstitialForInAppPerk(
        @NonNull Activity activity,
        @NonNull String rewardNonce,
        @NonNull NonCashPerkCallback callback
    ) {
        if (consumedRewardNonces.contains(rewardNonce)) {
            return false;
        }
        if (rewardedInterstitialAd == null
            || !isFresh(rewardedInterstitialLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            rewardedInterstitialAd = null;
            preloadRewardedInterstitial(activity.getApplicationContext());
            return false;
        }
        if (!isFullscreenAdShowing.compareAndSet(false, true)) {
            return false;
        }

        RewardedInterstitialAd adToShow = rewardedInterstitialAd;
        rewardedInterstitialAd = null;
        transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.SHOWING);
        adToShow.setServerSideVerificationOptions(
            new ServerSideVerificationOptions.Builder().setCustomData(rewardNonce).build()
        );
        adToShow.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdImpression() {
                totalImpressions++;
            }

            @Override
            public void onAdClicked() {
                totalClicks++;
            }

            @Override
            public void onAdDismissedFullScreenContent() {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.DISMISSED);
                transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.RELOADING);
                preloadRewardedInterstitial(activity.getApplicationContext());
                callback.onAdClosed();
            }

            @Override
            public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.FAILED);
                recordShowError("RewardedInterstitial", adError);
                preloadRewardedInterstitial(activity.getApplicationContext());
                callback.onAdFailedToShow(
                    String.valueOf(adError.getCode()),
                    adError.getMessage(),
                    adError.getDomain()
                );
            }
        });
        adToShow.show(activity, rewardItem -> {
            if ((rewardItem.getAmount() > 0 || rewardItem.getType() != null)
                && consumedRewardNonces.add(rewardNonce)) {
                getOrCreateDiag(FORMAT_REWARDED_INTERSTITIAL).rewardVerificationStatus = "sdk_verified_nonce";
                callback.onPerkUnlocked("eligible_reward_point", 1, rewardNonce);
            }
        });
        return true;
    }

    // ------------------------------------------------------------------------
    // 6. NATIVE AD + BINDER WITH CLEAR "Ad" ATTRIBUTION
    // ------------------------------------------------------------------------
    public void loadNativeAd(@NonNull Context context, @NonNull NativeAd.OnNativeAdLoadedListener listener) {
        Context appContext = context.getApplicationContext();
        if (!canRequestAds() || BuildConfig.ADMOB_NATIVE_UNIT_ID.isEmpty() || !isNetworkAvailable(appContext)) {
            return;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(appContext);
            return;
        }
        if (nativeRetryAttempt >= BACKOFF_DELAYS_MS.length) {
            return;
        }
        if (!isLoadingNative.compareAndSet(false, true)) {
            return;
        }
        transitionFormatState(FORMAT_NATIVE, AdLifecycleState.LOADING);
        totalRequests++;
        AdLoader adLoader = new AdLoader.Builder(appContext, BuildConfig.ADMOB_NATIVE_UNIT_ID)
            .forNativeAd(nativeAd -> {
                isLoadingNative.set(false);
                nativeRetryAttempt = 0;
                nativeExhaustedAtMs = 0L;
                if (activeNativeAd != null) {
                    activeNativeAd.destroy();
                }
                activeNativeAd = nativeAd;
                totalMatched++;
                totalLoaded++;
                transitionFormatState(FORMAT_NATIVE, AdLifecycleState.LOADED);
                listener.onNativeAdLoaded(nativeAd);
            })
            .withAdListener(new AdListener() {
                @Override
                public void onAdImpression() {
                    totalImpressions++;
                }

                @Override
                public void onAdClicked() {
                    totalClicks++;
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    isLoadingNative.set(false);
                    transitionFormatState(FORMAT_NATIVE, AdLifecycleState.FAILED);
                    recordLoadError("Native", loadAdError);
                    int attempt = nativeRetryAttempt++;
                    if (attempt >= BACKOFF_DELAYS_MS.length) {
                        nativeExhaustedAtMs = System.currentTimeMillis();
                    } else {
                        scheduleBackoffRetry(attempt, () -> loadNativeAd(appContext, listener));
                    }
                }
            })
            .withNativeAdOptions(new NativeAdOptions.Builder().build())
            .build();
        adLoader.loadAd(new AdRequest.Builder().build());
    }

    public void renderNativeAdIntoContainer(@NonNull Activity activity, @NonNull ViewGroup container, @NonNull NativeAd nativeAd) {
        NativeAdView adView = (NativeAdView) LayoutInflater.from(activity)
            .inflate(R.layout.admob_native_card, container, false);

        TextView headlineView = adView.findViewById(R.id.ad_headline);
        TextView bodyView = adView.findViewById(R.id.ad_body);
        TextView advertiserView = adView.findViewById(R.id.ad_advertiser);
        Button ctaButton = adView.findViewById(R.id.ad_call_to_action);
        ImageView iconView = adView.findViewById(R.id.ad_app_icon);
        MediaView mediaView = adView.findViewById(R.id.ad_media);

        headlineView.setText(nativeAd.getHeadline());
        adView.setHeadlineView(headlineView);
        adView.setMediaView(mediaView);

        if (nativeAd.getBody() != null) {
            bodyView.setVisibility(View.VISIBLE);
            bodyView.setText(nativeAd.getBody());
            adView.setBodyView(bodyView);
        } else {
            bodyView.setVisibility(View.GONE);
        }

        if (nativeAd.getCallToAction() != null) {
            ctaButton.setVisibility(View.VISIBLE);
            ctaButton.setText(nativeAd.getCallToAction());
            adView.setCallToActionView(ctaButton);
        } else {
            ctaButton.setVisibility(View.GONE);
        }

        if (nativeAd.getIcon() != null) {
            iconView.setVisibility(View.VISIBLE);
            iconView.setImageDrawable(nativeAd.getIcon().getDrawable());
            adView.setIconView(iconView);
        } else {
            iconView.setVisibility(View.GONE);
        }

        if (nativeAd.getAdvertiser() != null) {
            advertiserView.setText(nativeAd.getAdvertiser());
            adView.setAdvertiserView(advertiserView);
        }

        adView.setNativeAd(nativeAd);
        container.removeAllViews();
        container.addView(adView);
    }

    public void destroyNativeAd() {
        if (activeNativeAd != null) {
            activeNativeAd.destroy();
            activeNativeAd = null;
        }
        isLoadingNative.set(false);
        transitionFormatState(FORMAT_NATIVE, AdLifecycleState.DISMISSED);
    }

    public void destroyAll() {
        mainHandler.removeCallbacksAndMessages(RETRY_TOKEN);
        destroyBanner();
        destroyNativeAd();
    }

    public boolean isFormatReady(@NonNull String format) {
        switch (format) {
            case FORMAT_BANNER:
                return activeBannerViewRef != null && activeBannerViewRef.get() != null
                    && getFormatState(FORMAT_BANNER) == AdLifecycleState.LOADED;
            case FORMAT_APP_OPEN:
                return appOpenAd != null && isFresh(appOpenLoadedAtMs, APP_OPEN_EXPIRATION_MS);
            case FORMAT_INTERSTITIAL:
                return interstitialAd != null && isFresh(interstitialLoadedAtMs, FULLSCREEN_EXPIRATION_MS);
            case FORMAT_REWARDED:
                return rewardedAd != null && isFresh(rewardedLoadedAtMs, FULLSCREEN_EXPIRATION_MS);
            case FORMAT_REWARDED_INTERSTITIAL:
                return rewardedInterstitialAd != null && isFresh(rewardedInterstitialLoadedAtMs, FULLSCREEN_EXPIRATION_MS);
            case FORMAT_NATIVE:
                return activeNativeAd != null;
            default:
                return false;
        }
    }

    private void scheduleBackoffRetry(int attemptIndex, @NonNull Runnable retryAction) {
        if (attemptIndex >= BACKOFF_DELAYS_MS.length) {
            Log.i(TAG, "Max backoff attempts reached for current window; waiting for cooldown, foreground, or network recovery.");
            return;
        }
        long baseMs = BACKOFF_DELAYS_MS[attemptIndex];
        double jitter = ThreadLocalRandom.current().nextDouble(0.8d, 1.2d);
        long delayMs = Math.max(1000L, Math.round(baseMs * jitter));
        HandlerCompat.postDelayed(mainHandler, retryAction, RETRY_TOKEN, delayMs);
    }

    @NonNull
    public String getDiagnosticsJson() {
        try {
            JSONObject obj = new JSONObject();
            obj.put("sdkInitialized", isSdkInitialized.get());
            obj.put("canRequestAds", canRequestAds());
            obj.put("workflowBusy", isWorkflowBusy());
            obj.put("testMode", BuildConfig.IS_ADMOB_TEST_MODE);
            obj.put("appVersion", BuildConfig.VERSION_NAME);
            obj.put("deviceModel", Build.MODEL != null ? Build.MODEL : "unknown");
            obj.put("androidVersion", Build.VERSION.RELEASE != null ? Build.VERSION.RELEASE : "unknown");
            obj.put("androidSdk", Build.VERSION.SDK_INT);
            obj.put("bannerReady", isFormatReady(FORMAT_BANNER));
            obj.put("appOpenReady", isFormatReady(FORMAT_APP_OPEN));
            obj.put("interstitialReady", isFormatReady(FORMAT_INTERSTITIAL));
            obj.put("rewardedReady", isFormatReady(FORMAT_REWARDED));
            obj.put("rewardedInterstitialReady", isFormatReady(FORMAT_REWARDED_INTERSTITIAL));
            obj.put("nativeReady", isFormatReady(FORMAT_NATIVE));

            JSONObject states = new JSONObject();
            states.put(FORMAT_BANNER, getFormatState(FORMAT_BANNER).name());
            states.put(FORMAT_NATIVE, getFormatState(FORMAT_NATIVE).name());
            states.put(FORMAT_INTERSTITIAL, getFormatState(FORMAT_INTERSTITIAL).name());
            states.put(FORMAT_REWARDED, getFormatState(FORMAT_REWARDED).name());
            states.put(FORMAT_REWARDED_INTERSTITIAL, getFormatState(FORMAT_REWARDED_INTERSTITIAL).name());
            states.put(FORMAT_APP_OPEN, getFormatState(FORMAT_APP_OPEN).name());
            obj.put("formatStates", states);

            JSONObject perFormatDiag = new JSONObject();
            for (String fmtKey : new String[] {
                FORMAT_BANNER, FORMAT_NATIVE, FORMAT_INTERSTITIAL,
                FORMAT_REWARDED, FORMAT_REWARDED_INTERSTITIAL, FORMAT_APP_OPEN
            }) {
                FormatDiagnosticState d = getOrCreateDiag(fmtKey);
                JSONObject fObj = new JSONObject();
                fObj.put("redactedUnitId", d.redactedUnitId);
                fObj.put("state", getFormatState(fmtKey).name());
                fObj.put("lastRequestAtMs", d.lastRequestAtMs);
                fObj.put("lastLoadedAtMs", d.lastLoadedAtMs);
                fObj.put("lastShownAtMs", d.lastShownAtMs);
                fObj.put("lastErrorAtMs", d.lastErrorAtMs);
                fObj.put("nextRetryAtMs", d.nextRetryAtMs);
                fObj.put("retryCount", d.retryCount);
                fObj.put("lastErrorCode", d.lastErrorCode);
                fObj.put("lastErrorDomain", d.lastErrorDomain);
                fObj.put("lastErrorMessage", d.lastErrorMessage);
                fObj.put("loadStatus", d.loadStatus);
                fObj.put("showStatus", d.showStatus);
                fObj.put("rewardVerificationStatus", d.rewardVerificationStatus);
                perFormatDiag.put(fmtKey, fObj);
            }
            obj.put("formatDiagnostics", perFormatDiag);

            obj.put("requests", totalRequests);
            obj.put("matched", totalMatched);
            obj.put("loaded", totalLoaded);
            obj.put("impressions", totalImpressions);
            obj.put("clicks", totalClicks);
            obj.put("noFill", totalNoFill);
            obj.put("loadErrors", totalLoadErrors);
            obj.put("showErrors", totalShowErrors);
            obj.put("lastErrorFormat", lastAdErrorFormat != null ? lastAdErrorFormat : "");
            obj.put("lastErrorCode", lastAdErrorCode);
            obj.put("lastErrorDomain", lastAdErrorDomain != null ? lastAdErrorDomain : "");
            obj.put("lastErrorTimestamp", lastAdErrorTimestamp);
            obj.put("lastErrorMessage", lastAdErrorMessage != null ? lastAdErrorMessage : "");
            return obj.toString();
        } catch (Exception e) {
            return "{}";
        }
    }
}
