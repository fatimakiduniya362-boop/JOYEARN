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
import com.google.android.gms.ads.AdInspectorError;
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdLoader;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.AdapterResponseInfo;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.ResponseInfo;
import com.google.android.gms.ads.appopen.AppOpenAd;
import com.google.android.gms.ads.initialization.AdapterStatus;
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
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Centralized Smart Ads Engine for JoyEarn (Google AdMob + Google UMP).
 *
 * Reliability, Maximum Legitimate Delivery & Security Guarantees:
 * - Supports all 6 AdMob formats (Adaptive Anchored Banner, Native Advanced, Interstitial,
 *   Rewarded Video, Rewarded Interstitial, App Open).
 * - Independent per-format frequency caps: Rewarded Ads, Banners, and Native Ads NEVER
 *   consume automatic Interstitial or App Open daily limits.
 * - On-demand pending-show wait queue: if a user taps Watch Rewarded Ad / Rewarded Interstitial
 *   or hits a natural Interstitial break while inventory is still loading, waits cleanly up to
 *   PENDING_SHOW_TIMEOUT_MS and displays immediately when onAdLoaded fires.
 * - Automatic reload immediately after every dismissal or show failure across all formats.
 * - Cold-start App Open attempt window (3.5s bounded) + foreground resume delivery without
 *   double-skip bugs.
 * - Active Banner & Native container WeakReference recovery on cooldown reset and reconnect.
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
        boolean unitFormatValid = false;
        boolean unitProductionConfigured = false;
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
        String adSourceName = "";
        String adSourceId = "";
        String adapterClassName = "";
        long loadLatencyMs = 0L;
        String responseId = "";
        String mediationSummary = "";
        int requests = 0;
        int matched = 0;
        int loaded = 0;
        int impressions = 0;
        int clicks = 0;
        int noFill = 0;
        int loadErrors = 0;
        int showErrors = 0;
    }

    private static final class PendingInterstitialRequest {
        final WeakReference<Activity> activityRef;
        final InterstitialShowCallback callback;
        final Runnable timeoutRunnable;

        PendingInterstitialRequest(
            @NonNull Activity activity,
            @NonNull InterstitialShowCallback callback,
            @NonNull Runnable timeoutRunnable
        ) {
            this.activityRef = new WeakReference<>(activity);
            this.callback = callback;
            this.timeoutRunnable = timeoutRunnable;
        }
    }

    private static final class PendingPerkRequest {
        final WeakReference<Activity> activityRef;
        final String rewardNonce;
        final NonCashPerkCallback callback;
        final Runnable timeoutRunnable;

        PendingPerkRequest(
            @NonNull Activity activity,
            @NonNull String rewardNonce,
            @NonNull NonCashPerkCallback callback,
            @NonNull Runnable timeoutRunnable
        ) {
            this.activityRef = new WeakReference<>(activity);
            this.rewardNonce = rewardNonce;
            this.callback = callback;
            this.timeoutRunnable = timeoutRunnable;
        }
    }

    private static final long FULLSCREEN_EXPIRATION_MS = 55L * 60L * 1000L; // 55 mins
    private static final long APP_OPEN_EXPIRATION_MS = 4L * 60L * 60L * 1000L; // 4 hours
    private static final long INTERSTITIAL_COOLDOWN_MS = 45_000L; // 45s natural-break pacing
    private static final long APP_OPEN_COOLDOWN_MS = 300_000L; // 5 mins between foreground resumes
    private static final long ANTI_STACK_GAP_MS = 10_000L; // 10s anti-overlap guard after any fullscreen ad closes
    private static final long INITIAL_APP_OPEN_WINDOW_MS = 12_000L; // Bounded cold-start wait window for 3G/4G
    private static final long PENDING_SHOW_TIMEOUT_MS = 8_000L; // Bounded wait if user taps Watch Ad while loading
    private static final int MAX_INTERSTITIAL_ADS_PER_DAY = 30;
    private static final int MAX_REWARDED_ADS_PER_DAY = 50;
    private static final int MAX_APP_OPEN_ADS_PER_DAY = 24;
    private static final String PREFS_NAME = "joyearn_ads_prefs";
    private static final long RETRY_COOLDOWN_RESET_MS = 5L * 60L * 1000L; // Reset exhausted retries after 5 mins
    private static final long[] BACKOFF_DELAYS_MS = {5000L, 15000L, 45000L, 120000L};

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final AtomicBoolean isMobileAdsInitializeCalled = new AtomicBoolean(false);
    private final AtomicBoolean isSdkInitialized = new AtomicBoolean(false);
    private final AtomicBoolean isFullscreenAdShowing = new AtomicBoolean(false);
    private final AtomicBoolean consentRetryInFlight = new AtomicBoolean(false);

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
    private volatile boolean bannerPermanentError = false;
    private long nativeExhaustedAtMs = 0L;
    private long appOpenExhaustedAtMs = 0L;
    private long interstitialExhaustedAtMs = 0L;
    private long rewardedExhaustedAtMs = 0L;
    private long rewardedInterstitialExhaustedAtMs = 0L;

    private long appOpenLoadedAtMs = 0L;
    private long interstitialLoadedAtMs = 0L;
    private long rewardedLoadedAtMs = 0L;
    private long rewardedInterstitialLoadedAtMs = 0L;
    private long nativeLoadedAtMs = 0L;

    private long lastInterstitialShownAtMs = 0L;
    private long lastAppOpenShownAtMs = 0L;
    private long lastFullscreenShownAtMs = 0L;
    private long coldLaunchStartedAtMs = 0L;
    private final AtomicBoolean initialAppOpenAttempted = new AtomicBoolean(false);

    private volatile String umpStatus = "not_started";
    private volatile int lastUmpErrorCode = 0;
    private volatile String lastUmpErrorMessage = "";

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
    @Nullable
    private WeakReference<Activity> activeBannerActivityRef;
    @Nullable
    private WeakReference<ViewGroup> activeBannerContainerRef;
    @Nullable
    private WeakReference<Activity> activeNativeActivityRef;
    @Nullable
    private WeakReference<ViewGroup> activeNativeContainerRef;
    @Nullable
    private WeakReference<NativeAd> renderedNativeAdRef;
    private volatile boolean bannerVisibilityRequested = true;
    private volatile boolean nativeUiActive = false;
    private int consentRetryAttempt = 0;
    @Nullable
    private WeakReference<Activity> initialAppOpenActivityRef;
    @Nullable
    private WeakReference<Activity> lastConsentActivityRef;
    @Nullable
    private NativeAd.OnNativeAdLoadedListener activeNativeListener;
    private final List<NativeAdDataCallback> pendingNativeCallbacks =
        Collections.synchronizedList(new ArrayList<>());

    @Nullable
    private PendingInterstitialRequest pendingInterstitialRequest;
    @Nullable
    private PendingPerkRequest pendingRewardedRequest;
    @Nullable
    private PendingPerkRequest pendingRewardedInterstitialRequest;

    private final Set<String> consumedRewardNonces =
        Collections.synchronizedSet(new HashSet<>());
    private final Set<String> workflowBusyReasons =
        Collections.synchronizedSet(new HashSet<>());

    private static final Object RETRY_TOKEN = new Object();
    private static final Object CONSENT_RETRY_TOKEN = new Object();

    // Mediation adapter readiness telemetry
    private int mediationAdapterCount = 0;
    private int mediationAdaptersReady = 0;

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
    @Nullable
    private String lastRejectReasonCode = null;
    @Nullable
    private String lastRejectMessage = null;
    @Nullable
    private WeakReference<Context> cachedAppContextRef = null;
    @NonNull
    private String hydratedCountersDateKey = "";
    @Nullable
    private volatile String currentUserUid = null;

    // Runtime-configurable AppCreator24-style admin controls (persisted in SharedPreferences)
    private volatile boolean runtimeConfigHydrated = false;
    private volatile boolean runtimeAdsEnabled = true;
    private volatile boolean runtimeBannersEnabled = true;
    private volatile boolean runtimeNativeEnabled = true;
    private volatile boolean runtimeInterstitialsEnabled = true;
    private volatile boolean runtimeRewardedEnabled = true;
    @NonNull
    private volatile String runtimeBannerPosition = "bottom";
    private volatile long runtimeInterstitialCooldownMs = INTERSTITIAL_COOLDOWN_MS;
    private volatile long runtimeAppOpenCooldownMs = APP_OPEN_COOLDOWN_MS;
    private volatile int runtimeMaxInterstitialPerDay = MAX_INTERSTITIAL_ADS_PER_DAY;
    private volatile int runtimeMaxRewardedPerDay = MAX_REWARDED_ADS_PER_DAY;

    private void hydrateRuntimeConfigIfNeeded(@Nullable Context context) {
        if (runtimeConfigHydrated) return;
        Context resolved = context != null
            ? context.getApplicationContext()
            : (cachedAppContextRef != null ? cachedAppContextRef.get() : null);
        if (resolved == null) return;
        SharedPreferences prefs = getAdsPrefs(resolved);
        runtimeAdsEnabled = prefs.getBoolean("rt_ads_enabled", true);
        runtimeBannersEnabled = prefs.getBoolean("rt_banners_enabled", true);
        runtimeNativeEnabled = prefs.getBoolean("rt_native_enabled", true);
        runtimeInterstitialsEnabled = prefs.getBoolean("rt_interstitials_enabled", true);
        runtimeRewardedEnabled = prefs.getBoolean("rt_rewarded_enabled", true);
        String pos = prefs.getString("rt_banner_position", "bottom");
        runtimeBannerPosition = ("top".equals(pos) || "bottom".equals(pos) || "inactive".equals(pos)) ? pos : "bottom";
        runtimeInterstitialCooldownMs = Math.max(0L, Math.min(600_000L, prefs.getLong("rt_int_cd_ms", INTERSTITIAL_COOLDOWN_MS)));
        runtimeAppOpenCooldownMs = Math.max(0L, Math.min(3_600_000L, prefs.getLong("rt_ao_cd_ms", APP_OPEN_COOLDOWN_MS)));
        runtimeMaxInterstitialPerDay = Math.max(1, Math.min(100, prefs.getInt("rt_max_int_day", MAX_INTERSTITIAL_ADS_PER_DAY)));
        runtimeMaxRewardedPerDay = Math.max(1, Math.min(100, prefs.getInt("rt_max_rew_day", MAX_REWARDED_ADS_PER_DAY)));
        runtimeConfigHydrated = true;
    }

    public void applyRuntimeConfigJson(@NonNull Context context, @NonNull String jsonConfig) {
        Context appContext = context.getApplicationContext();
        cacheAppContext(appContext);
        hydrateRuntimeConfigIfNeeded(appContext);
        try {
            JSONObject obj = new JSONObject(jsonConfig);
            SharedPreferences.Editor editor = getAdsPrefs(appContext).edit();
            if (obj.has("adsEnabled")) {
                runtimeAdsEnabled = obj.optBoolean("adsEnabled", runtimeAdsEnabled);
                editor.putBoolean("rt_ads_enabled", runtimeAdsEnabled);
            }
            if (obj.has("bannersEnabled")) {
                runtimeBannersEnabled = obj.optBoolean("bannersEnabled", runtimeBannersEnabled);
                editor.putBoolean("rt_banners_enabled", runtimeBannersEnabled);
            }
            if (obj.has("feedNativeEnabled")) {
                runtimeNativeEnabled = obj.optBoolean("feedNativeEnabled", runtimeNativeEnabled);
                editor.putBoolean("rt_native_enabled", runtimeNativeEnabled);
            }
            if (obj.has("gamesInterstitialsEnabled")) {
                runtimeInterstitialsEnabled = obj.optBoolean("gamesInterstitialsEnabled", runtimeInterstitialsEnabled);
                editor.putBoolean("rt_interstitials_enabled", runtimeInterstitialsEnabled);
            }
            if (obj.has("rewardedPerksEnabled")) {
                runtimeRewardedEnabled = obj.optBoolean("rewardedPerksEnabled", runtimeRewardedEnabled);
                editor.putBoolean("rt_rewarded_enabled", runtimeRewardedEnabled);
            }
            if (obj.has("bannerPosition")) {
                String pos = obj.optString("bannerPosition", runtimeBannerPosition);
                if ("top".equals(pos) || "bottom".equals(pos) || "inactive".equals(pos)) {
                    runtimeBannerPosition = pos;
                    editor.putString("rt_banner_position", pos);
                }
            }
            if (obj.has("interstitialCooldownSeconds")) {
                long sec = Math.max(0L, Math.min(600L, Math.round(obj.optDouble("interstitialCooldownSeconds", runtimeInterstitialCooldownMs / 1000.0))));
                runtimeInterstitialCooldownMs = sec * 1000L;
                editor.putLong("rt_int_cd_ms", runtimeInterstitialCooldownMs);
            }
            if (obj.has("appOpenCooldownSeconds")) {
                long sec = Math.max(0L, Math.min(3600L, Math.round(obj.optDouble("appOpenCooldownSeconds", runtimeAppOpenCooldownMs / 1000.0))));
                runtimeAppOpenCooldownMs = sec * 1000L;
                editor.putLong("rt_ao_cd_ms", runtimeAppOpenCooldownMs);
            }
            if (obj.has("maxFullscreenAdsPerDay")) {
                runtimeMaxInterstitialPerDay = Math.max(1, Math.min(100, obj.optInt("maxFullscreenAdsPerDay", runtimeMaxInterstitialPerDay)));
                editor.putInt("rt_max_int_day", runtimeMaxInterstitialPerDay);
            }
            if (obj.has("maxRewardedAdsPerDay")) {
                runtimeMaxRewardedPerDay = Math.max(1, Math.min(100, obj.optInt("maxRewardedAdsPerDay", runtimeMaxRewardedPerDay)));
                editor.putInt("rt_max_rew_day", runtimeMaxRewardedPerDay);
            }
            editor.apply();
            if (!runtimeAdsEnabled || !runtimeBannersEnabled || "inactive".equals(runtimeBannerPosition)) {
                setBannerVisible(false);
            }
            if (!runtimeAdsEnabled || !runtimeNativeEnabled) {
                hideNativeAdContainer();
            }
        } catch (Exception e) {
            Log.w(TAG, "Ignored malformed runtime ad config payload");
        }
    }

    public void setCurrentUserUid(@Nullable String uid) {
        if (uid == null) {
            this.currentUserUid = null;
            return;
        }
        String clean = uid.trim();
        if (clean.isEmpty() || "local".equalsIgnoreCase(clean) || "guest".equalsIgnoreCase(clean)) {
            this.currentUserUid = null;
        } else {
            this.currentUserUid = clean.length() > 128 ? clean.substring(0, 128) : clean;
        }
    }

    private final Map<String, FormatDiagnosticState> formatDiagnostics = new ConcurrentHashMap<>();

    private static String redactUnitId(@Nullable String unitId) {
        if (unitId == null || unitId.isEmpty()) return "unset";
        if (unitId.length() <= 6) return "*****";
        return "*****" + unitId.substring(unitId.length() - 6);
    }

    private static boolean isValidAdUnitIdFormat(@Nullable String unitId) {
        if (unitId == null) return false;
        return unitId.trim().matches("^ca-app-pub-\\d{16}/\\d{10}$");
    }

    private static boolean isProductionAdUnitId(@Nullable String unitId) {
        return isValidAdUnitIdFormat(unitId) && unitId != null && !unitId.contains("3940256099942544");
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
        diag.unitFormatValid = isValidAdUnitIdFormat(unitId);
        diag.unitProductionConfigured = isProductionAdUnitId(unitId);
        diag.rewardVerificationStatus = rewardStatus;
    }

    @NonNull
    private String getTodayDateKey() {
        return new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(new java.util.Date());
    }

    private void cacheAppContext(@Nullable Context context) {
        if (context != null) {
            cachedAppContextRef = new WeakReference<>(context.getApplicationContext());
        }
    }

    private void hydrateCountersFromPrefs(@Nullable Context context) {
        Context resolved = context != null
            ? context.getApplicationContext()
            : (cachedAppContextRef != null ? cachedAppContextRef.get() : null);
        if (resolved == null) return;
        cacheAppContext(resolved);
        String todayKey = getTodayDateKey();
        if (todayKey.equals(hydratedCountersDateKey)) {
            return;
        }
        SharedPreferences prefs = getAdsPrefs(resolved);
        String savedDate = prefs.getString("diag_counters_date", "");
        hydratedCountersDateKey = todayKey;
        if (!todayKey.equals(savedDate)) {
            totalRequests = 0;
            totalMatched = 0;
            totalLoaded = 0;
            totalImpressions = 0;
            totalClicks = 0;
            totalNoFill = 0;
            totalLoadErrors = 0;
            totalShowErrors = 0;
            for (String fmtKey : new String[] {
                FORMAT_BANNER, FORMAT_NATIVE, FORMAT_INTERSTITIAL,
                FORMAT_REWARDED, FORMAT_REWARDED_INTERSTITIAL, FORMAT_APP_OPEN
            }) {
                FormatDiagnosticState d = getOrCreateDiag(fmtKey);
                d.requests = 0;
                d.matched = 0;
                d.loaded = 0;
                d.impressions = 0;
                d.clicks = 0;
                d.noFill = 0;
                d.loadErrors = 0;
                d.showErrors = 0;
            }
            return;
        }
        int sumReq = 0, sumMatch = 0, sumLoad = 0, sumImp = 0, sumClick = 0, sumNf = 0, sumLe = 0, sumSe = 0;
        for (String fmtKey : new String[] {
            FORMAT_BANNER, FORMAT_NATIVE, FORMAT_INTERSTITIAL,
            FORMAT_REWARDED, FORMAT_REWARDED_INTERSTITIAL, FORMAT_APP_OPEN
        }) {
            FormatDiagnosticState d = getOrCreateDiag(fmtKey);
            d.requests = Math.max(d.requests, prefs.getInt("cnt_" + fmtKey + "_req", 0));
            d.matched = Math.max(d.matched, prefs.getInt("cnt_" + fmtKey + "_match", 0));
            d.loaded = Math.max(d.loaded, prefs.getInt("cnt_" + fmtKey + "_load", 0));
            d.impressions = Math.max(d.impressions, prefs.getInt("cnt_" + fmtKey + "_imp", 0));
            d.clicks = Math.max(d.clicks, prefs.getInt("cnt_" + fmtKey + "_click", 0));
            d.noFill = Math.max(d.noFill, prefs.getInt("cnt_" + fmtKey + "_nf", 0));
            d.loadErrors = Math.max(d.loadErrors, prefs.getInt("cnt_" + fmtKey + "_le", 0));
            d.showErrors = Math.max(d.showErrors, prefs.getInt("cnt_" + fmtKey + "_se", 0));
            sumReq += d.requests;
            sumMatch += d.matched;
            sumLoad += d.loaded;
            sumImp += d.impressions;
            sumClick += d.clicks;
            sumNf += d.noFill;
            sumLe += d.loadErrors;
            sumSe += d.showErrors;
        }
        totalRequests = Math.max(totalRequests, sumReq);
        totalMatched = Math.max(totalMatched, sumMatch);
        totalLoaded = Math.max(totalLoaded, sumLoad);
        totalImpressions = Math.max(totalImpressions, sumImp);
        totalClicks = Math.max(totalClicks, sumClick);
        totalNoFill = Math.max(totalNoFill, sumNf);
        totalLoadErrors = Math.max(totalLoadErrors, sumLe);
        totalShowErrors = Math.max(totalShowErrors, sumSe);
    }

    private void persistFormatCounters(@NonNull String formatKey, @Nullable Context context) {
        Context resolved = context != null
            ? context.getApplicationContext()
            : (cachedAppContextRef != null ? cachedAppContextRef.get() : null);
        if (resolved == null) return;
        FormatDiagnosticState d = getOrCreateDiag(formatKey);
        String todayKey = getTodayDateKey();
        hydratedCountersDateKey = todayKey;
        getAdsPrefs(resolved).edit()
            .putString("diag_counters_date", todayKey)
            .putInt("cnt_" + formatKey + "_req", d.requests)
            .putInt("cnt_" + formatKey + "_match", d.matched)
            .putInt("cnt_" + formatKey + "_load", d.loaded)
            .putInt("cnt_" + formatKey + "_imp", d.impressions)
            .putInt("cnt_" + formatKey + "_click", d.clicks)
            .putInt("cnt_" + formatKey + "_nf", d.noFill)
            .putInt("cnt_" + formatKey + "_le", d.loadErrors)
            .putInt("cnt_" + formatKey + "_se", d.showErrors)
            .apply();
    }

    private void recordFormatRequest(@NonNull String formatKey, @Nullable Context context) {
        hydrateCountersFromPrefs(context);
        totalRequests++;
        getOrCreateDiag(formatKey).requests++;
        persistFormatCounters(formatKey, context);
    }

    private void recordFormatMatchedLoaded(@NonNull String formatKey, @Nullable Context context) {
        hydrateCountersFromPrefs(context);
        totalMatched++;
        totalLoaded++;
        FormatDiagnosticState d = getOrCreateDiag(formatKey);
        d.matched++;
        d.loaded++;
        persistFormatCounters(formatKey, context);
    }

    private void recordFormatImpression(@NonNull String formatKey, @Nullable Context context) {
        hydrateCountersFromPrefs(context);
        totalImpressions++;
        getOrCreateDiag(formatKey).impressions++;
        persistFormatCounters(formatKey, context);
    }

    private void recordFormatClick(@NonNull String formatKey, @Nullable Context context) {
        hydrateCountersFromPrefs(context);
        totalClicks++;
        getOrCreateDiag(formatKey).clicks++;
        persistFormatCounters(formatKey, context);
    }

    private boolean setRejectReason(@NonNull String code, @NonNull String message) {
        lastRejectReasonCode = code;
        lastRejectMessage = message;
        return false;
    }

    @Nullable
    public String getLastRejectReasonCode() {
        return lastRejectReasonCode;
    }

    @Nullable
    public String getLastRejectMessage() {
        return lastRejectMessage;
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

    public interface NativeAdDataCallback {
        void onResult(boolean loaded, @Nullable NativeAd nativeAd, @Nullable String errorMessage);
    }

    public interface AdInspectorCallback {
        void onClosed(boolean opened, @Nullable String errorMessage);
    }

    /**
     * Marks startup launch timestamp so cold-start App Open Ads can display cleanly once ready
     * within INITIAL_APP_OPEN_WINDOW_MS without hanging app startup.
     */
    public void onLaunchActivityCreated(@NonNull Activity activity) {
        if (coldLaunchStartedAtMs == 0L) {
            coldLaunchStartedAtMs = System.currentTimeMillis();
        }
        initialAppOpenActivityRef = new WeakReference<>(activity);
        lastConsentActivityRef = new WeakReference<>(activity);
    }

    private final java.util.concurrent.atomic.AtomicBoolean consentFlowActive =
        new java.util.concurrent.atomic.AtomicBoolean(false);

    /**
     * Runs Google UMP consent update, presents consent form if required,
     * and initializes Google Mobile Ads SDK once consent permits.
     */
    public void gatherConsentAndInitialize(@NonNull Activity activity, @Nullable ConsentCallback callback) {
        onLaunchActivityCreated(activity);
        Context appContext = activity.getApplicationContext();
        cacheAppContext(appContext);
        hydrateCountersFromPrefs(appContext);
        consentInformation = UserMessagingPlatform.getConsentInformation(activity);
        if (!consentFlowActive.compareAndSet(false, true)) {
            if (canRequestAds()) {
                initializeMobileAdsOnce(appContext);
                if (callback != null) {
                    callback.onConsentFlowComplete(true, null);
                }
            }
            return;
        }
        umpStatus = "requesting";

        ConsentRequestParameters params = new ConsentRequestParameters.Builder()
            .setTagForUnderAgeOfConsent(false)
            .build();

        consentInformation.requestConsentInfoUpdate(
            activity,
            params,
            () -> {
                if (activity.isFinishing() || activity.isDestroyed()) {
                    consentFlowActive.set(false);
                    consentRetryInFlight.set(false);
                    umpStatus = canRequestAds() ? "ready" : "activity_destroyed";
                    if (callback != null) {
                        callback.onConsentFlowComplete(canRequestAds(), "Activity no longer active for UMP form");
                    }
                    return;
                }
                UserMessagingPlatform.loadAndShowConsentFormIfRequired(
                    activity,
                    formError -> {
                        consentFlowActive.set(false);
                        consentRetryInFlight.set(false);
                        if (formError != null) {
                            lastUmpErrorCode = formError.getErrorCode();
                            lastUmpErrorMessage = formError.getMessage() != null ? formError.getMessage() : "";
                            Log.w(TAG, "UMP consent form notice (" + formError.getErrorCode() + "): " + formError.getMessage());
                        } else {
                            lastUmpErrorCode = 0;
                            lastUmpErrorMessage = "";
                        }
                        boolean canRequest = canRequestAds();
                        umpStatus = canRequest ? "ready" : (formError != null ? "form_error" : "consent_required");
                        if (canRequest) {
                            consentRetryAttempt = 0;
                            mainHandler.removeCallbacksAndMessages(CONSENT_RETRY_TOKEN);
                            initializeMobileAdsOnce(appContext);
                        } else if (formError != null) {
                            scheduleConsentRetry(activity);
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
                consentFlowActive.set(false);
                consentRetryInFlight.set(false);
                lastUmpErrorCode = requestError.getErrorCode();
                lastUmpErrorMessage = requestError.getMessage() != null ? requestError.getMessage() : "";
                Log.w(TAG, "UMP consent info update notice (" + requestError.getErrorCode() + "): " + requestError.getMessage());
                boolean canRequest = canRequestAds();
                umpStatus = canRequest ? "ready_cached" : "request_error";
                if (canRequest) {
                    consentRetryAttempt = 0;
                    mainHandler.removeCallbacksAndMessages(CONSENT_RETRY_TOKEN);
                    initializeMobileAdsOnce(appContext);
                } else {
                    scheduleConsentRetry(activity);
                }
                if (callback != null) {
                    callback.onConsentFlowComplete(canRequest, requestError.getMessage());
                }
            }
        );

        // Returning users who already have valid consent initialize immediately
        if (canRequestAds()) {
            consentRetryAttempt = 0;
            umpStatus = "ready";
            initializeMobileAdsOnce(appContext);
        }
    }

    private void scheduleConsentRetry(@NonNull Activity activity) {
        if (canRequestAds() || consentRetryAttempt >= 3) {
            return;
        }
        int attemptIdx = consentRetryAttempt++;
        long delayMs = BACKOFF_DELAYS_MS[Math.min(attemptIdx, BACKOFF_DELAYS_MS.length - 1)];
        WeakReference<Activity> actRef = new WeakReference<>(activity);
        HandlerCompat.postDelayed(mainHandler, () -> {
            Activity target = actRef.get();
            if (target != null && !target.isFinishing() && !target.isDestroyed() && !canRequestAds()) {
                retryConsentIfNeeded(target);
            }
        }, CONSENT_RETRY_TOKEN, delayMs);
    }

    /**
     * Recovers from cold-start offline UMP failures when network returns or app resumes foreground.
     */
    public void retryConsentIfNeeded(@Nullable Activity activity) {
        if (canRequestAds()) {
            return;
        }
        Activity target = activity != null
            ? activity
            : (lastConsentActivityRef != null ? lastConsentActivityRef.get() : null);
        if (target == null && initialAppOpenActivityRef != null) {
            target = initialAppOpenActivityRef.get();
        }
        if (target == null || target.isFinishing() || target.isDestroyed()) {
            return;
        }
        if (!isNetworkAvailable(target.getApplicationContext())) {
            return;
        }
        if (!consentRetryInFlight.compareAndSet(false, true)) {
            return;
        }
        Activity finalTarget = target;
        mainHandler.post(() -> {
            if (finalTarget.isFinishing() || finalTarget.isDestroyed()) {
                consentRetryInFlight.set(false);
                return;
            }
            gatherConsentAndInitialize(finalTarget, (canRequestAds, errorMessage) -> {
                consentRetryInFlight.set(false);
                if (canRequestAds && !finalTarget.isFinishing() && !finalTarget.isDestroyed()) {
                    preloadAllFormats(finalTarget.getApplicationContext());
                }
            });
        });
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
                    lastUmpErrorCode = formError.getErrorCode();
                    lastUmpErrorMessage = formError.getMessage() != null ? formError.getMessage() : "";
                    Log.w(TAG, "UMP privacy options form error: " + formError.getMessage());
                } else if (canRequestAds()) {
                    umpStatus = "ready";
                    initializeMobileAdsOnce(activity.getApplicationContext());
                }
            }
        );
    }

    public void openAdInspector(@NonNull Activity activity, @NonNull AdInspectorCallback callback) {
        if (activity.isFinishing() || activity.isDestroyed()) {
            callback.onClosed(false, "Activity unavailable for Ad Inspector");
            return;
        }
        MobileAds.openAdInspector(activity, adInspectorError -> {
            if (adInspectorError != null) {
                Log.w(TAG, "Ad Inspector notice (" + adInspectorError.getCode() + "): " + adInspectorError.getMessage());
                callback.onClosed(false, adInspectorError.getMessage());
            } else {
                callback.onClosed(true, null);
            }
        });
    }

    private static boolean isValidAdMobAppIdFormat(@Nullable String appId) {
        if (appId == null) return false;
        return appId.trim().matches("^ca-app-pub-\\d{16}~\\d{10}$");
    }

    private static boolean isDuplicateDashboardAppId(@Nullable String appId) {
        if (appId == null) return false;
        String trimmed = appId.trim();
        return "ca-app-pub-8422377062060454~8374158812".equals(trimmed)
            || "ca-app-pub-8422377062060454~3121832137".equals(trimmed);
    }

    private static boolean isPermanentLoadError(int code) {
        return code == AdRequest.ERROR_CODE_INVALID_REQUEST
            || code == AdRequest.ERROR_CODE_APP_ID_MISSING
            || code == AdRequest.ERROR_CODE_REQUEST_ID_MISMATCH
            || code == AdRequest.ERROR_CODE_INVALID_AD_STRING;
    }

    public void initializeMobileAdsOnce(@NonNull Context appContext) {
        if (!canRequestAds()) {
            Log.w(TAG, "UMP consent not satisfied (canRequestAds=false). Blocking MobileAds.initialize().");
            return;
        }
        String appId = BuildConfig.ADMOB_APP_ID != null ? BuildConfig.ADMOB_APP_ID.trim() : "";
        if (appId.isEmpty() || !isValidAdMobAppIdFormat(appId)) {
            Log.w(TAG, "AdMob App ID is empty or invalid. Production ad initialization gated until valid ID is configured.");
            return;
        }
        if (isDuplicateDashboardAppId(appId)) {
            Log.e(TAG, "Refusing to initialize duplicate/non-canonical AdMob App ID. Use main JOY EARN LEARNER App ID.");
            return;
        }
        if (!BuildConfig.IS_ADMOB_TEST_MODE && appId.contains("3940256099942544")) {
            Log.e(TAG, "Refusing to initialize Google test App ID in a release build.");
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
            Map<String, AdapterStatus> statusMap = initializationStatus.getAdapterStatusMap();
            int totalAdapters = statusMap.size();
            int readyAdapters = 0;
            for (AdapterStatus s : statusMap.values()) {
                if (s != null && s.getInitializationState() == AdapterStatus.State.READY) {
                    readyAdapters++;
                }
            }
            mediationAdapterCount = totalAdapters;
            mediationAdaptersReady = readyAdapters;
            Log.i(
                TAG,
                "Google Mobile Ads SDK initialized. TestMode=" + BuildConfig.IS_ADMOB_TEST_MODE
                    + " AdaptersReady=" + readyAdapters + "/" + totalAdapters
            );
            preloadAllFormats(appContext);
        });
    }

    private void resetExhaustedRetriesIfCooledDown(long now, @NonNull Context appContext) {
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
        if (!bannerPermanentError
            && bannerRetryAttempt >= BACKOFF_DELAYS_MS.length
            && bannerExhaustedAtMs > 0L
            && (now - bannerExhaustedAtMs) >= RETRY_COOLDOWN_RESET_MS) {
            bannerRetryAttempt = 0;
            bannerExhaustedAtMs = 0L;
            if (getFormatState(FORMAT_BANNER) == AdLifecycleState.FAILED) {
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.RECOVERING);
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.RELOADING);
                reloadActiveBannerIfNeeded(appContext);
            }
        }
        if (nativeRetryAttempt >= BACKOFF_DELAYS_MS.length && (now - nativeExhaustedAtMs) >= RETRY_COOLDOWN_RESET_MS) {
            nativeRetryAttempt = 0;
            nativeExhaustedAtMs = 0L;
            if (getFormatState(FORMAT_NATIVE) == AdLifecycleState.FAILED) {
                transitionFormatState(FORMAT_NATIVE, AdLifecycleState.RECOVERING);
                transitionFormatState(FORMAT_NATIVE, AdLifecycleState.RELOADING);
                reloadActiveNativeIfNeeded(appContext);
            }
        }
    }

    public void preloadAllFormats(@NonNull Context context) {
        Context appContext = context.getApplicationContext();
        hydrateRuntimeConfigIfNeeded(appContext);
        if (!runtimeAdsEnabled) {
            return;
        }
        if (!canRequestAds() || !isNetworkAvailable(appContext)) {
            return;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(appContext);
            return;
        }
        resetExhaustedRetriesIfCooledDown(System.currentTimeMillis(), appContext);
        preloadAppOpen(appContext);
        preloadInterstitial(appContext);
        preloadRewarded(appContext);
        preloadRewardedInterstitial(appContext);
        reloadActiveBannerIfNeeded(appContext);
        reloadActiveNativeIfNeeded(appContext);
    }

    public void onNetworkAvailable(@NonNull Context appContext) {
        final Context safeAppContext = appContext.getApplicationContext();
        mainHandler.post(() -> {
            mainHandler.removeCallbacksAndMessages(RETRY_TOKEN);
            bannerRetryAttempt = 0;
            bannerPermanentError = false;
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
                    initializeMobileAdsOnce(safeAppContext);
                } else {
                    preloadAllFormats(safeAppContext);
                }
            } else {
                retryConsentIfNeeded(null);
            }
        });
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

    private int getTodayFormatCount(@NonNull Context context, @NonNull String keyPrefix) {
        SharedPreferences prefs = getAdsPrefs(context);
        String todayKey = new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(new java.util.Date());
        String savedDate = prefs.getString(keyPrefix + "_date", "");
        if (!todayKey.equals(savedDate)) {
            return 0;
        }
        return prefs.getInt(keyPrefix + "_count", 0);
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
        SharedPreferences.Editor editor = prefs.edit()
            .putLong("last_fullscreen_shown_ms", now);

        if (FORMAT_APP_OPEN.equals(formatKey)) {
            int count = getTodayFormatCount(context, "app_open");
            editor.putString("app_open_date", todayKey);
            editor.putInt("app_open_count", count + 1);
            editor.putLong("last_app_open_shown_ms", now);
        } else if (FORMAT_INTERSTITIAL.equals(formatKey)) {
            int count = getTodayFormatCount(context, "interstitial");
            editor.putString("interstitial_date", todayKey);
            editor.putInt("interstitial_count", count + 1);
            editor.putLong("last_interstitial_shown_ms", now);
        } else if (FORMAT_REWARDED.equals(formatKey) || FORMAT_REWARDED_INTERSTITIAL.equals(formatKey)) {
            int count = getTodayFormatCount(context, "rewarded");
            editor.putString("rewarded_date", todayKey);
            editor.putInt("rewarded_count", count + 1);
        }
        editor.apply();
    }

    public void onAppForegrounded(@Nullable Activity currentActivity) {
        if (currentActivity == null || currentActivity.isFinishing() || currentActivity.isDestroyed()) {
            return;
        }
        lastConsentActivityRef = new WeakReference<>(currentActivity);
        Context appContext = currentActivity.getApplicationContext();
        hydrateCooldownsFromPrefs(appContext);
        if (!canRequestAds()) {
            retryConsentIfNeeded(currentActivity);
            return;
        }
        if (!isNetworkAvailable(appContext)) {
            return;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(appContext);
            return;
        }
        resetExhaustedRetriesIfCooledDown(System.currentTimeMillis(), appContext);
        // Never interrupt active Camera, Upload, Wallet, or Checkout workflows with App Open Ad
        if (currentActivity instanceof NativeCameraActivity || isWorkflowBusy()) {
            preloadAllFormats(appContext);
            return;
        }
        initialAppOpenActivityRef = new WeakReference<>(currentActivity);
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

    private void recordResponseInfo(@NonNull String formatKey, @Nullable ResponseInfo responseInfo) {
        if (responseInfo == null) {
            return;
        }
        FormatDiagnosticState diag = getOrCreateDiag(formatKey);
        if (responseInfo.getResponseId() != null) {
            diag.responseId = responseInfo.getResponseId();
        }
        AdapterResponseInfo loaded = responseInfo.getLoadedAdapterResponseInfo();
        if (loaded != null) {
            diag.adSourceName = loaded.getAdSourceName() != null ? loaded.getAdSourceName() : "";
            diag.adSourceId = loaded.getAdSourceId() != null ? loaded.getAdSourceId() : "";
            diag.adapterClassName = loaded.getAdapterClassName() != null ? loaded.getAdapterClassName() : "";
            diag.loadLatencyMs = loaded.getLatencyMillis();
        }
        List<AdapterResponseInfo> responses = responseInfo.getAdapterResponses();
        if (responses != null && !responses.isEmpty()) {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < Math.min(responses.size(), 4); i++) {
                AdapterResponseInfo item = responses.get(i);
                if (item == null) continue;
                if (sb.length() > 0) sb.append(" | ");
                String name = item.getAdSourceName() != null && !item.getAdSourceName().isEmpty()
                    ? item.getAdSourceName()
                    : item.getAdapterClassName();
                sb.append(name != null ? name : "adapter")
                    .append(":")
                    .append(item.getLatencyMillis())
                    .append("ms");
                if (item.getAdError() != null) {
                    sb.append("[err=").append(item.getAdError().getCode()).append("]");
                }
            }
            diag.mediationSummary = sb.toString();
        }
    }

    private void recordLoadError(@NonNull String format, @NonNull LoadAdError loadAdError) {
        int code = loadAdError.getCode();
        String domain = loadAdError.getDomain() != null ? loadAdError.getDomain() : "com.google.android.gms.ads";
        long now = System.currentTimeMillis();
        String canonical = toCanonicalFormatKey(format);
        hydrateCountersFromPrefs(null);
        lastAdErrorFormat = format;
        lastAdErrorCode = code;
        lastAdErrorDomain = domain;
        lastAdErrorTimestamp = now;
        lastAdErrorMessage = format + " (" + code + "): " + loadAdError.getMessage();
        FormatDiagnosticState diag = getOrCreateDiag(canonical);
        if (code == AdRequest.ERROR_CODE_NO_FILL) {
            totalNoFill++;
            diag.noFill++;
        } else {
            totalLoadErrors++;
            diag.loadErrors++;
        }
        diag.lastErrorAtMs = now;
        diag.lastErrorCode = code;
        diag.lastErrorDomain = domain;
        diag.lastErrorMessage = loadAdError.getMessage() != null ? loadAdError.getMessage() : "";
        diag.loadStatus = code == AdRequest.ERROR_CODE_NO_FILL ? "no_fill" : "load_failed_" + code;
        recordResponseInfo(canonical, loadAdError.getResponseInfo());
        persistFormatCounters(canonical, null);
        Log.w(TAG, lastAdErrorMessage + " | domain=" + domain + " | appVersion=" + BuildConfig.VERSION_NAME);
    }

    private void recordShowError(@NonNull String format, @NonNull AdError adError) {
        int code = adError.getCode();
        String domain = adError.getDomain() != null ? adError.getDomain() : "com.google.android.gms.ads";
        long now = System.currentTimeMillis();
        String canonical = toCanonicalFormatKey(format);
        hydrateCountersFromPrefs(null);
        totalShowErrors++;
        lastAdErrorFormat = format;
        lastAdErrorCode = code;
        lastAdErrorDomain = domain;
        lastAdErrorTimestamp = now;
        lastAdErrorMessage = format + "Show (" + code + "): " + adError.getMessage();
        FormatDiagnosticState diag = getOrCreateDiag(canonical);
        diag.showErrors++;
        diag.lastErrorAtMs = now;
        diag.lastErrorCode = code;
        diag.lastErrorDomain = domain;
        diag.lastErrorMessage = adError.getMessage() != null ? adError.getMessage() : "";
        diag.showStatus = "show_failed_" + code;
        persistFormatCounters(canonical, null);
        Log.w(TAG, lastAdErrorMessage + " | domain=" + domain + " | appVersion=" + BuildConfig.VERSION_NAME);
    }

    // ------------------------------------------------------------------------
    // 1. ADAPTIVE ANCHORED BANNER AD (Lifecycle-managed + Retry Recovery)
    // ------------------------------------------------------------------------
    public void registerBannerHost(@NonNull Activity activity, @Nullable ViewGroup container) {
        activeBannerActivityRef = new WeakReference<>(activity);
        if (container != null) {
            activeBannerContainerRef = new WeakReference<>(container);
        }
    }

    @Nullable
    public AdView attachAdaptiveBannerAd(@NonNull Activity activity, @NonNull ViewGroup container) {
        activeBannerActivityRef = new WeakReference<>(activity);
        activeBannerContainerRef = new WeakReference<>(container);
        cacheAppContext(activity.getApplicationContext());
        hydrateCountersFromPrefs(activity.getApplicationContext());

        hydrateRuntimeConfigIfNeeded(activity.getApplicationContext());
        if (!runtimeAdsEnabled || !runtimeBannersEnabled || "inactive".equals(runtimeBannerPosition)
            || !canRequestAds() || BuildConfig.ADMOB_BANNER_UNIT_ID.isEmpty() || bannerPermanentError) {
            container.setVisibility(View.GONE);
            return null;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(activity.getApplicationContext());
            return null;
        }
        if (container.getChildCount() > 0 && container.getChildAt(0) instanceof AdView) {
            AdView existing = (AdView) container.getChildAt(0);
            activeBannerViewRef = new WeakReference<>(existing);
            AdLifecycleState curState = getFormatState(FORMAT_BANNER);
            if (!bannerPermanentError
                && (curState == AdLifecycleState.FAILED
                || curState == AdLifecycleState.DISMISSED
                || curState == AdLifecycleState.NOT_INITIALIZED)
                && isNetworkAvailable(activity.getApplicationContext())
                && isLoadingBanner.compareAndSet(false, true)) {
                bannerRetryAttempt = 0;
                bannerExhaustedAtMs = 0L;
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.RELOADING);
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.LOADING);
                recordFormatRequest(FORMAT_BANNER, activity.getApplicationContext());
                existing.loadAd(new AdRequest.Builder().build());
            }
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
                bannerPermanentError = false;
                bannerRetryAttempt = 0;
                bannerExhaustedAtMs = 0L;
                adView.setVisibility(View.VISIBLE);
                container.setVisibility(bannerVisibilityRequested ? View.VISIBLE : View.GONE);
                recordFormatMatchedLoaded(FORMAT_BANNER, activity.getApplicationContext());
                recordResponseInfo(FORMAT_BANNER, adView.getResponseInfo());
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.LOADED);
            }

            @Override
            public void onAdImpression() {
                recordFormatImpression(FORMAT_BANNER, activity.getApplicationContext());
            }

            @Override
            public void onAdClicked() {
                recordFormatClick(FORMAT_BANNER, activity.getApplicationContext());
            }

            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                isLoadingBanner.set(false);
                container.setVisibility(View.GONE);
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.FAILED);
                recordLoadError("Banner", loadAdError);
                if (isPermanentLoadError(loadAdError.getCode())) {
                    bannerPermanentError = true;
                    bannerExhaustedAtMs = 0L;
                    bannerRetryAttempt = BACKOFF_DELAYS_MS.length;
                    Log.w(TAG, "Banner permanent config/account error (" + loadAdError.getCode() + "); stopping retries.");
                    return;
                }
                int attempt = bannerRetryAttempt++;
                if (attempt >= BACKOFF_DELAYS_MS.length) {
                    bannerExhaustedAtMs = System.currentTimeMillis();
                } else {
                    scheduleBackoffRetry(FORMAT_BANNER, attempt, () -> {
                        AdView current = activeBannerViewRef != null ? activeBannerViewRef.get() : null;
                        if (current != null && current.getParent() != null
                            && !activity.isFinishing() && !activity.isDestroyed()
                            && isSdkInitialized.get()
                            && canRequestAds() && isNetworkAvailable(activity.getApplicationContext())
                            && isLoadingBanner.compareAndSet(false, true)) {
                            transitionFormatState(FORMAT_BANNER, AdLifecycleState.RELOADING);
                            recordFormatRequest(FORMAT_BANNER, activity.getApplicationContext());
                            transitionFormatState(FORMAT_BANNER, AdLifecycleState.LOADING);
                            current.loadAd(new AdRequest.Builder().build());
                        }
                    });
                }
            }
        });
        container.removeAllViews();
        container.addView(adView);
        container.setVisibility(View.GONE);
        transitionFormatState(FORMAT_BANNER, AdLifecycleState.LOADING);
        recordFormatRequest(FORMAT_BANNER, activity.getApplicationContext());
        adView.loadAd(new AdRequest.Builder().build());
        return adView;
    }

    private void reloadActiveBannerIfNeeded(@NonNull Context appContext) {
        if (!canRequestAds() || BuildConfig.ADMOB_BANNER_UNIT_ID.isEmpty() || bannerPermanentError
            || !isNetworkAvailable(appContext) || !isSdkInitialized.get()) return;
        AdLifecycleState state = getFormatState(FORMAT_BANNER);
        if (state == AdLifecycleState.LOADED || state == AdLifecycleState.LOADING) return;
        if (bannerRetryAttempt >= BACKOFF_DELAYS_MS.length) return;

        AdView current = activeBannerViewRef != null ? activeBannerViewRef.get() : null;
        Activity activity = activeBannerActivityRef != null ? activeBannerActivityRef.get() : null;
        ViewGroup container = activeBannerContainerRef != null ? activeBannerContainerRef.get() : null;

        if (current != null && current.getParent() != null
            && activity != null && !activity.isFinishing() && !activity.isDestroyed()) {
            if (isLoadingBanner.compareAndSet(false, true)) {
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.RELOADING);
                transitionFormatState(FORMAT_BANNER, AdLifecycleState.LOADING);
                recordFormatRequest(FORMAT_BANNER, appContext);
                current.loadAd(new AdRequest.Builder().build());
            }
        } else if (activity != null && !activity.isFinishing() && !activity.isDestroyed() && container != null) {
            attachAdaptiveBannerAd(activity, container);
        }
    }

    public void setBannerVisible(boolean visible) {
        ViewGroup container = activeBannerContainerRef != null ? activeBannerContainerRef.get() : null;
        if (container != null) {
            hydrateRuntimeConfigIfNeeded(container.getContext().getApplicationContext());
        }
        visible = visible && runtimeAdsEnabled && runtimeBannersEnabled && !"inactive".equals(runtimeBannerPosition);
        bannerVisibilityRequested = visible;
        if (container != null) {
            boolean hasLoadedBanner = activeBannerViewRef != null
                && activeBannerViewRef.get() != null
                && getFormatState(FORMAT_BANNER) == AdLifecycleState.LOADED;
            container.setVisibility(visible && hasLoadedBanner ? View.VISIBLE : View.GONE);
            if (visible) {
                resumeBanners();
                if (!bannerPermanentError) {
                    reloadActiveBannerIfNeeded(container.getContext().getApplicationContext());
                }
            } else {
                pauseBanners();
            }
        }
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
    // 2. APP OPEN AD (4-hour TTL, 5-min resume cooldown, cold-start window)
    // ------------------------------------------------------------------------
    public void preloadAppOpen(@NonNull Context context) {
        Context appContext = context.getApplicationContext();
        cacheAppContext(appContext);
        hydrateRuntimeConfigIfNeeded(appContext);
        if (!runtimeAdsEnabled || !canRequestAds() || BuildConfig.ADMOB_APP_OPEN_UNIT_ID.isEmpty() || !isNetworkAvailable(appContext)) {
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
        recordFormatRequest(FORMAT_APP_OPEN, appContext);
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
                    recordFormatMatchedLoaded(FORMAT_APP_OPEN, appContext);
                    recordResponseInfo(FORMAT_APP_OPEN, ad.getResponseInfo());
                    transitionFormatState(FORMAT_APP_OPEN, AdLifecycleState.LOADED);

                    // Cold-start bounded startup attempt: if loaded within 12s of app launch, show cleanly
                    Activity launchAct = initialAppOpenActivityRef != null ? initialAppOpenActivityRef.get() : null;
                    boolean withinStartupWindow = coldLaunchStartedAtMs > 0L
                        && (System.currentTimeMillis() - coldLaunchStartedAtMs) <= INITIAL_APP_OPEN_WINDOW_MS;
                    if (withinStartupWindow
                        && !isWorkflowBusy()
                        && !(launchAct instanceof NativeCameraActivity)
                        && initialAppOpenAttempted.compareAndSet(false, true)
                        && launchAct != null && !launchAct.isFinishing() && !launchAct.isDestroyed()) {
                        showAppOpenIfAvailable(launchAct, null);
                    }
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    appOpenAd = null;
                    isLoadingAppOpen.set(false);
                    transitionFormatState(FORMAT_APP_OPEN, AdLifecycleState.FAILED);
                    recordLoadError("AppOpen", loadAdError);
                    if (isPermanentLoadError(loadAdError.getCode())) {
                        appOpenExhaustedAtMs = 0L;
                        appOpenRetryAttempt = BACKOFF_DELAYS_MS.length;
                        Log.w(TAG, "AppOpen permanent config/account error (" + loadAdError.getCode() + "); stopping retries.");
                        return;
                    }
                    int attempt = appOpenRetryAttempt++;
                    if (attempt >= BACKOFF_DELAYS_MS.length) {
                        appOpenExhaustedAtMs = System.currentTimeMillis();
                    } else {
                        scheduleBackoffRetry(FORMAT_APP_OPEN, attempt, () -> preloadAppOpen(appContext));
                    }
                }
            }
        );
    }

    public boolean showAppOpenIfAvailable(@NonNull Activity activity, @Nullable Runnable onComplete) {
        Context appContext = activity.getApplicationContext();
        cacheAppContext(appContext);
        hydrateCooldownsFromPrefs(appContext);
        if (activity instanceof NativeCameraActivity || isWorkflowBusy()) {
            setRejectReason("WORKFLOW_BUSY", "App Open suppressed during active workflow");
            if (onComplete != null) onComplete.run();
            return false;
        }
        hydrateRuntimeConfigIfNeeded(appContext);
        if (!runtimeAdsEnabled) {
            setRejectReason("ADS_DISABLED", "Ads disabled by admin configuration");
            if (onComplete != null) onComplete.run();
            return false;
        }
        long now = System.currentTimeMillis();
        if (lastAppOpenShownAtMs > 0L && (now - lastAppOpenShownAtMs) < runtimeAppOpenCooldownMs) {
            setRejectReason("COOLDOWN_ACTIVE", "App Open cooldown active");
            if (onComplete != null) onComplete.run();
            return false;
        }
        if (lastFullscreenShownAtMs > 0L && (now - lastFullscreenShownAtMs) < ANTI_STACK_GAP_MS) {
            setRejectReason("ANTI_STACK_GAP", "Anti-stacking fullscreen pause active");
            if (onComplete != null) onComplete.run();
            return false;
        }
        if (getTodayFormatCount(appContext, "app_open") >= MAX_APP_OPEN_ADS_PER_DAY) {
            setRejectReason("DAILY_CAP_REACHED", "Daily App Open limit reached");
            if (onComplete != null) onComplete.run();
            return false;
        }
        if (appOpenAd == null || !isFresh(appOpenLoadedAtMs, APP_OPEN_EXPIRATION_MS)) {
            appOpenAd = null;
            setRejectReason("AD_NOT_READY", "App Open ad not loaded yet");
            preloadAppOpen(appContext);
            if (onComplete != null) onComplete.run();
            return false;
        }
        if (!isFullscreenAdShowing.compareAndSet(false, true)) {
            setRejectReason("SDK_SHOWING", "Another fullscreen ad is already showing");
            if (onComplete != null) onComplete.run();
            return false;
        }

        initialAppOpenAttempted.set(true);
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
                recordFormatImpression(FORMAT_APP_OPEN, appContext);
            }

            @Override
            public void onAdClicked() {
                recordFormatClick(FORMAT_APP_OPEN, appContext);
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
    // 3. INTERSTITIAL AD (55-min TTL, 45s pacing, pending-load wait & reload)
    // ------------------------------------------------------------------------
    public void preloadInterstitial(@NonNull Context context) {
        Context appContext = context.getApplicationContext();
        cacheAppContext(appContext);
        hydrateRuntimeConfigIfNeeded(appContext);
        if (!runtimeAdsEnabled || !runtimeInterstitialsEnabled || !canRequestAds() || BuildConfig.ADMOB_INTERSTITIAL_UNIT_ID.isEmpty() || !isNetworkAvailable(appContext)) {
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
        recordFormatRequest(FORMAT_INTERSTITIAL, appContext);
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
                    recordFormatMatchedLoaded(FORMAT_INTERSTITIAL, appContext);
                    recordResponseInfo(FORMAT_INTERSTITIAL, ad.getResponseInfo());
                    transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.LOADED);

                    PendingInterstitialRequest pending = pendingInterstitialRequest;
                    if (pending != null) {
                        pendingInterstitialRequest = null;
                        mainHandler.removeCallbacks(pending.timeoutRunnable);
                        Activity act = pending.activityRef.get();
                        if (act != null && !act.isFinishing() && !act.isDestroyed()) {
                            boolean shown = showLoadedInterstitialInternal(act, pending.callback);
                            if (!shown) {
                                pending.callback.onFailedToShow("SHOW_BLOCKED", "Unable to show loaded interstitial", "joyearn.ads");
                            }
                        } else {
                            pending.callback.onFailedToShow("ACTIVITY_DESTROYED", "Activity unavailable", "joyearn.ads");
                        }
                    }
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    interstitialAd = null;
                    isLoadingInterstitial.set(false);
                    transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.FAILED);
                    recordLoadError("Interstitial", loadAdError);

                    PendingInterstitialRequest pending = pendingInterstitialRequest;
                    if (pending != null) {
                        pendingInterstitialRequest = null;
                        mainHandler.removeCallbacks(pending.timeoutRunnable);
                        pending.callback.onFailedToShow(
                            String.valueOf(loadAdError.getCode()),
                            loadAdError.getMessage(),
                            loadAdError.getDomain()
                        );
                    }

                    if (isPermanentLoadError(loadAdError.getCode())) {
                        interstitialExhaustedAtMs = 0L;
                        interstitialRetryAttempt = BACKOFF_DELAYS_MS.length;
                        Log.w(TAG, "Interstitial permanent config/account error (" + loadAdError.getCode() + "); stopping retries.");
                        return;
                    }

                    int attempt = interstitialRetryAttempt++;
                    if (attempt >= BACKOFF_DELAYS_MS.length) {
                        interstitialExhaustedAtMs = System.currentTimeMillis();
                    } else {
                        scheduleBackoffRetry(FORMAT_INTERSTITIAL, attempt, () -> preloadInterstitial(appContext));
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
        cacheAppContext(appContext);
        hydrateCooldownsFromPrefs(appContext);
        if (activity instanceof NativeCameraActivity || isWorkflowBusy()) {
            return setRejectReason("WORKFLOW_BUSY", "Interstitial suppressed during active workflow");
        }
        if (isFullscreenAdShowing.get()) {
            return setRejectReason("SDK_SHOWING", "Another fullscreen ad is already showing");
        }
        if (BuildConfig.ADMOB_INTERSTITIAL_UNIT_ID.isEmpty()) {
            return setRejectReason("UNIT_ID_UNSET", "Interstitial Ad Unit ID is not configured");
        }
        if (!canRequestAds()) {
            return setRejectReason("CONSENT_PENDING", "UMP consent pending");
        }
        if (!isNetworkAvailable(appContext)) {
            return setRejectReason("OFFLINE", "Device offline");
        }
        hydrateRuntimeConfigIfNeeded(appContext);
        if (!runtimeAdsEnabled || !runtimeInterstitialsEnabled) {
            return setRejectReason("ADS_DISABLED", "Interstitial ads disabled by admin configuration");
        }
        long now = System.currentTimeMillis();
        if (lastInterstitialShownAtMs > 0L && (now - lastInterstitialShownAtMs) < runtimeInterstitialCooldownMs) {
            return setRejectReason("COOLDOWN_ACTIVE", "Interstitial pacing cooldown active");
        }
        if (lastFullscreenShownAtMs > 0L && (now - lastFullscreenShownAtMs) < ANTI_STACK_GAP_MS) {
            return setRejectReason("ANTI_STACK_GAP", "Anti-stacking fullscreen pause active");
        }
        if (getTodayFormatCount(appContext, "interstitial") >= runtimeMaxInterstitialPerDay) {
            return setRejectReason("DAILY_CAP_REACHED", "Daily interstitial cap reached");
        }
        if (interstitialAd != null && isFresh(interstitialLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            return showLoadedInterstitialInternal(activity, callback);
        }

        interstitialAd = null;
        if (pendingInterstitialRequest != null) {
            return setRejectReason("ALREADY_IN_PROGRESS", "Interstitial load already in progress");
        }
        if (interstitialRetryAttempt >= BACKOFF_DELAYS_MS.length) {
            interstitialRetryAttempt = 0;
            interstitialExhaustedAtMs = 0L;
        }
        Runnable timeout = () -> {
            PendingInterstitialRequest pending = pendingInterstitialRequest;
            if (pending != null) {
                pendingInterstitialRequest = null;
                pending.callback.onFailedToShow("LOAD_TIMEOUT", "Interstitial load timed out", "joyearn.ads");
            }
        };
        pendingInterstitialRequest = new PendingInterstitialRequest(activity, callback, timeout);
        mainHandler.postDelayed(timeout, PENDING_SHOW_TIMEOUT_MS);
        preloadInterstitial(appContext);
        return true;
    }

    private boolean showLoadedInterstitialInternal(
        @NonNull Activity activity,
        @NonNull InterstitialShowCallback callback
    ) {
        if (interstitialAd == null || !isFresh(interstitialLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            return setRejectReason("AD_NOT_READY", "Loaded interstitial expired");
        }
        if (!isFullscreenAdShowing.compareAndSet(false, true)) {
            return setRejectReason("SDK_SHOWING", "Another fullscreen ad is already showing");
        }
        Context appContext = activity.getApplicationContext();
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
                recordFormatImpression(FORMAT_INTERSTITIAL, appContext);
            }

            @Override
            public void onAdClicked() {
                recordFormatClick(FORMAT_INTERSTITIAL, appContext);
            }

            @Override
            public void onAdDismissedFullScreenContent() {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.DISMISSED);
                transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.RELOADING);
                preloadInterstitial(appContext);
                callback.onDismissed();
            }

            @Override
            public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_INTERSTITIAL, AdLifecycleState.FAILED);
                recordShowError("Interstitial", adError);
                preloadInterstitial(appContext);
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
    // 4. REWARDED VIDEO AD (Independent from Interstitial caps + On-demand Wait)
    // ------------------------------------------------------------------------
    public void preloadRewarded(@NonNull Context context) {
        Context appContext = context.getApplicationContext();
        cacheAppContext(appContext);
        hydrateRuntimeConfigIfNeeded(appContext);
        if (!runtimeAdsEnabled || !runtimeRewardedEnabled || !canRequestAds() || BuildConfig.ADMOB_REWARDED_UNIT_ID.isEmpty() || !isNetworkAvailable(appContext)) {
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
        recordFormatRequest(FORMAT_REWARDED, appContext);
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
                    recordFormatMatchedLoaded(FORMAT_REWARDED, appContext);
                    recordResponseInfo(FORMAT_REWARDED, ad.getResponseInfo());
                    transitionFormatState(FORMAT_REWARDED, AdLifecycleState.LOADED);

                    PendingPerkRequest pending = pendingRewardedRequest;
                    if (pending != null) {
                        pendingRewardedRequest = null;
                        mainHandler.removeCallbacks(pending.timeoutRunnable);
                        Activity act = pending.activityRef.get();
                        if (act != null && !act.isFinishing() && !act.isDestroyed()) {
                            boolean shown = showLoadedRewardedInternal(act, pending.rewardNonce, pending.callback);
                            if (!shown) {
                                pending.callback.onAdFailedToShow("SHOW_BLOCKED", "Unable to show loaded rewarded ad", "joyearn.ads");
                            }
                        } else {
                            pending.callback.onAdFailedToShow("ACTIVITY_DESTROYED", "Activity unavailable", "joyearn.ads");
                        }
                    }
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    rewardedAd = null;
                    isLoadingRewarded.set(false);
                    transitionFormatState(FORMAT_REWARDED, AdLifecycleState.FAILED);
                    recordLoadError("Rewarded", loadAdError);

                    PendingPerkRequest pending = pendingRewardedRequest;
                    if (pending != null) {
                        pendingRewardedRequest = null;
                        mainHandler.removeCallbacks(pending.timeoutRunnable);
                        pending.callback.onAdFailedToShow(
                            String.valueOf(loadAdError.getCode()),
                            loadAdError.getMessage(),
                            loadAdError.getDomain()
                        );
                    }

                    if (isPermanentLoadError(loadAdError.getCode())) {
                        rewardedExhaustedAtMs = 0L;
                        rewardedRetryAttempt = BACKOFF_DELAYS_MS.length;
                        Log.w(TAG, "Rewarded permanent config/account error (" + loadAdError.getCode() + "); stopping retries.");
                        return;
                    }

                    int attempt = rewardedRetryAttempt++;
                    if (attempt >= BACKOFF_DELAYS_MS.length) {
                        rewardedExhaustedAtMs = System.currentTimeMillis();
                    } else {
                        scheduleBackoffRetry(FORMAT_REWARDED, attempt, () -> preloadRewarded(appContext));
                    }
                }
            }
        );
    }

    /**
     * Shows a rewarded ad and unlocks a non-cash in-app perk (0 wallet points / $0.00) upon Google SDK
     * onUserEarnedReward completion. Never blocked by Interstitial cooldowns; if ad
     * is currently loading, waits up to 8s and displays immediately on load.
     */
    public boolean showRewardedForInAppPerk(
        @NonNull Activity activity,
        @NonNull String rewardNonce,
        @NonNull NonCashPerkCallback callback
    ) {
        if (consumedRewardNonces.contains(rewardNonce)) {
            return setRejectReason("DUPLICATE_NONCE", "Reward nonce already consumed");
        }
        if (isFullscreenAdShowing.get()) {
            return setRejectReason("SDK_SHOWING", "Another fullscreen ad is already showing");
        }
        Context appContext = activity.getApplicationContext();
        cacheAppContext(appContext);
        if (BuildConfig.ADMOB_REWARDED_UNIT_ID.isEmpty()) {
            return setRejectReason("UNIT_ID_UNSET", "Rewarded Ad Unit ID is not configured");
        }
        if (!canRequestAds()) {
            return setRejectReason("CONSENT_PENDING", "UMP consent pending");
        }
        if (!isNetworkAvailable(appContext)) {
            return setRejectReason("OFFLINE", "Device offline");
        }
        hydrateRuntimeConfigIfNeeded(appContext);
        if (!runtimeAdsEnabled || !runtimeRewardedEnabled) {
            return setRejectReason("ADS_DISABLED", "Rewarded ads disabled by admin configuration");
        }
        if (getTodayFormatCount(appContext, "rewarded") >= runtimeMaxRewardedPerDay) {
            return setRejectReason("DAILY_CAP_REACHED", "Daily rewarded ad limit reached");
        }
        if (rewardedAd != null && isFresh(rewardedLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            return showLoadedRewardedInternal(activity, rewardNonce, callback);
        }
        if (pendingRewardedRequest != null) {
            return setRejectReason("ALREADY_IN_PROGRESS", "Rewarded ad request already in progress");
        }
        // User explicitly tapped Watch Ad: reset backoff window & wait up to 8s for on-demand load
        rewardedAd = null;
        rewardedRetryAttempt = 0;
        rewardedExhaustedAtMs = 0L;

        Runnable timeout = () -> {
            PendingPerkRequest pending = pendingRewardedRequest;
            if (pending != null) {
                pendingRewardedRequest = null;
                pending.callback.onAdFailedToShow("NO_FILL_TIMEOUT", "Rewarded ad still loading or unavailable right now", "joyearn.ads");
            }
        };
        pendingRewardedRequest = new PendingPerkRequest(activity, rewardNonce, callback, timeout);
        mainHandler.postDelayed(timeout, PENDING_SHOW_TIMEOUT_MS);
        preloadRewarded(appContext);
        return true;
    }

    private boolean showLoadedRewardedInternal(
        @NonNull Activity activity,
        @NonNull String rewardNonce,
        @NonNull NonCashPerkCallback callback
    ) {
        if (rewardedAd == null || !isFresh(rewardedLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            return setRejectReason("AD_NOT_READY", "Loaded rewarded ad expired");
        }
        if (!isFullscreenAdShowing.compareAndSet(false, true)) {
            return setRejectReason("SDK_SHOWING", "Another fullscreen ad is already showing");
        }
        Context appContext = activity.getApplicationContext();
        RewardedAd adToShow = rewardedAd;
        rewardedAd = null;
        transitionFormatState(FORMAT_REWARDED, AdLifecycleState.SHOWING);
        ServerSideVerificationOptions.Builder ssvBuilder = new ServerSideVerificationOptions.Builder()
            .setCustomData(rewardNonce);
        if (currentUserUid != null && !currentUserUid.isEmpty()) {
            ssvBuilder.setUserId(currentUserUid);
        }
        adToShow.setServerSideVerificationOptions(ssvBuilder.build());

        adToShow.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdShowedFullScreenContent() {
                recordFullscreenAdShownInPrefs(appContext, FORMAT_REWARDED);
            }

            @Override
            public void onAdImpression() {
                recordFormatImpression(FORMAT_REWARDED, appContext);
            }

            @Override
            public void onAdClicked() {
                recordFormatClick(FORMAT_REWARDED, appContext);
            }

            @Override
            public void onAdDismissedFullScreenContent() {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_REWARDED, AdLifecycleState.DISMISSED);
                transitionFormatState(FORMAT_REWARDED, AdLifecycleState.RELOADING);
                preloadRewarded(appContext);
                callback.onAdClosed();
            }

            @Override
            public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_REWARDED, AdLifecycleState.FAILED);
                recordShowError("Rewarded", adError);
                preloadRewarded(appContext);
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
                callback.onPerkUnlocked("in_app_perk", 1, rewardNonce);
            }
        });
        return true;
    }

    public boolean showRewardedForInAppPerk(@NonNull Activity activity, @NonNull NonCashPerkCallback callback) {
        return showRewardedForInAppPerk(activity, "rew_" + UUID.randomUUID(), callback);
    }

    // ------------------------------------------------------------------------
    // 5. REWARDED INTERSTITIAL AD (On-demand wait + auto-reload)
    // ------------------------------------------------------------------------
    public void preloadRewardedInterstitial(@NonNull Context context) {
        Context appContext = context.getApplicationContext();
        cacheAppContext(appContext);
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
        recordFormatRequest(FORMAT_REWARDED_INTERSTITIAL, appContext);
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
                    recordFormatMatchedLoaded(FORMAT_REWARDED_INTERSTITIAL, appContext);
                    recordResponseInfo(FORMAT_REWARDED_INTERSTITIAL, ad.getResponseInfo());
                    transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.LOADED);

                    PendingPerkRequest pending = pendingRewardedInterstitialRequest;
                    if (pending != null) {
                        pendingRewardedInterstitialRequest = null;
                        mainHandler.removeCallbacks(pending.timeoutRunnable);
                        Activity act = pending.activityRef.get();
                        if (act != null && !act.isFinishing() && !act.isDestroyed()) {
                            boolean shown = showLoadedRewardedInterstitialInternal(act, pending.rewardNonce, pending.callback);
                            if (!shown) {
                                pending.callback.onAdFailedToShow("SHOW_BLOCKED", "Unable to show loaded rewarded interstitial", "joyearn.ads");
                            }
                        } else {
                            pending.callback.onAdFailedToShow("ACTIVITY_DESTROYED", "Activity unavailable", "joyearn.ads");
                        }
                    }
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    rewardedInterstitialAd = null;
                    isLoadingRewardedInterstitial.set(false);
                    transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.FAILED);
                    recordLoadError("RewardedInterstitial", loadAdError);

                    PendingPerkRequest pending = pendingRewardedInterstitialRequest;
                    if (pending != null) {
                        pendingRewardedInterstitialRequest = null;
                        mainHandler.removeCallbacks(pending.timeoutRunnable);
                        pending.callback.onAdFailedToShow(
                            String.valueOf(loadAdError.getCode()),
                            loadAdError.getMessage(),
                            loadAdError.getDomain()
                        );
                    }

                    if (isPermanentLoadError(loadAdError.getCode())) {
                        rewardedInterstitialExhaustedAtMs = 0L;
                        rewardedInterstitialRetryAttempt = BACKOFF_DELAYS_MS.length;
                        Log.w(TAG, "RewardedInterstitial permanent config/account error (" + loadAdError.getCode() + "); stopping retries.");
                        return;
                    }

                    int attempt = rewardedInterstitialRetryAttempt++;
                    if (attempt >= BACKOFF_DELAYS_MS.length) {
                        rewardedInterstitialExhaustedAtMs = System.currentTimeMillis();
                    } else {
                        scheduleBackoffRetry(FORMAT_REWARDED_INTERSTITIAL, attempt, () -> preloadRewardedInterstitial(appContext));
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
            return setRejectReason("DUPLICATE_NONCE", "Reward nonce already consumed");
        }
        if (isFullscreenAdShowing.get()) {
            return setRejectReason("SDK_SHOWING", "Another fullscreen ad is already showing");
        }
        Context appContext = activity.getApplicationContext();
        cacheAppContext(appContext);
        if (BuildConfig.ADMOB_REWARDED_INTERSTITIAL_UNIT_ID.isEmpty()) {
            return setRejectReason("UNIT_ID_UNSET", "Rewarded Interstitial Ad Unit ID is not configured");
        }
        if (!canRequestAds()) {
            return setRejectReason("CONSENT_PENDING", "UMP consent pending");
        }
        if (!isNetworkAvailable(appContext)) {
            return setRejectReason("OFFLINE", "Device offline");
        }
        if (getTodayFormatCount(appContext, "rewarded") >= MAX_REWARDED_ADS_PER_DAY) {
            return setRejectReason("DAILY_CAP_REACHED", "Daily rewarded ad limit reached");
        }
        if (rewardedInterstitialAd != null
            && isFresh(rewardedInterstitialLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            return showLoadedRewardedInterstitialInternal(activity, rewardNonce, callback);
        }
        if (pendingRewardedInterstitialRequest != null) {
            return setRejectReason("ALREADY_IN_PROGRESS", "Rewarded interstitial request already in progress");
        }
        rewardedInterstitialAd = null;
        rewardedInterstitialRetryAttempt = 0;
        rewardedInterstitialExhaustedAtMs = 0L;

        Runnable timeout = () -> {
            PendingPerkRequest pending = pendingRewardedInterstitialRequest;
            if (pending != null) {
                pendingRewardedInterstitialRequest = null;
                pending.callback.onAdFailedToShow("NO_FILL_TIMEOUT", "Rewarded interstitial unavailable right now", "joyearn.ads");
            }
        };
        pendingRewardedInterstitialRequest = new PendingPerkRequest(activity, rewardNonce, callback, timeout);
        mainHandler.postDelayed(timeout, PENDING_SHOW_TIMEOUT_MS);
        preloadRewardedInterstitial(appContext);
        return true;
    }

    private boolean showLoadedRewardedInterstitialInternal(
        @NonNull Activity activity,
        @NonNull String rewardNonce,
        @NonNull NonCashPerkCallback callback
    ) {
        if (rewardedInterstitialAd == null
            || !isFresh(rewardedInterstitialLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            return setRejectReason("AD_NOT_READY", "Loaded rewarded interstitial expired");
        }
        if (!isFullscreenAdShowing.compareAndSet(false, true)) {
            return setRejectReason("SDK_SHOWING", "Another fullscreen ad is already showing");
        }
        Context appContext = activity.getApplicationContext();
        RewardedInterstitialAd adToShow = rewardedInterstitialAd;
        rewardedInterstitialAd = null;
        transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.SHOWING);
        ServerSideVerificationOptions.Builder ssvBuilder = new ServerSideVerificationOptions.Builder()
            .setCustomData(rewardNonce);
        if (currentUserUid != null && !currentUserUid.isEmpty()) {
            ssvBuilder.setUserId(currentUserUid);
        }
        adToShow.setServerSideVerificationOptions(ssvBuilder.build());
        adToShow.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdShowedFullScreenContent() {
                recordFullscreenAdShownInPrefs(appContext, FORMAT_REWARDED_INTERSTITIAL);
            }

            @Override
            public void onAdImpression() {
                recordFormatImpression(FORMAT_REWARDED_INTERSTITIAL, appContext);
            }

            @Override
            public void onAdClicked() {
                recordFormatClick(FORMAT_REWARDED_INTERSTITIAL, appContext);
            }

            @Override
            public void onAdDismissedFullScreenContent() {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.DISMISSED);
                transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.RELOADING);
                preloadRewardedInterstitial(appContext);
                callback.onAdClosed();
            }

            @Override
            public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                isFullscreenAdShowing.set(false);
                transitionFormatState(FORMAT_REWARDED_INTERSTITIAL, AdLifecycleState.FAILED);
                recordShowError("RewardedInterstitial", adError);
                preloadRewardedInterstitial(appContext);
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
                callback.onPerkUnlocked("in_app_perk", 1, rewardNonce);
            }
        });
        return true;
    }

    // ------------------------------------------------------------------------
    // 6. NATIVE AD + BINDER WITH CLEAR "Ad" ATTRIBUTION & RECOVERY
    // ------------------------------------------------------------------------
    private void settlePendingNativeCallbacks(boolean loaded, @Nullable NativeAd ad, @Nullable String errorMessage) {
        List<NativeAdDataCallback> snapshot;
        synchronized (pendingNativeCallbacks) {
            if (pendingNativeCallbacks.isEmpty()) {
                return;
            }
            snapshot = new ArrayList<>(pendingNativeCallbacks);
            pendingNativeCallbacks.clear();
        }
        for (NativeAdDataCallback cb : snapshot) {
            if (cb != null) {
                cb.onResult(loaded, ad, errorMessage);
            }
        }
    }

    public void loadNativeAd(@NonNull Context context, @NonNull NativeAd.OnNativeAdLoadedListener listener) {
        activeNativeListener = listener;
        Context appContext = context.getApplicationContext();
        cacheAppContext(appContext);
        if (!canRequestAds() || BuildConfig.ADMOB_NATIVE_UNIT_ID.isEmpty() || !isNetworkAvailable(appContext)) {
            settlePendingNativeCallbacks(false, null, "Consent, Ad Unit ID, or network unavailable");
            return;
        }
        if (!isSdkInitialized.get()) {
            initializeMobileAdsOnce(appContext);
            settlePendingNativeCallbacks(false, null, "Google Mobile Ads SDK initializing");
            return;
        }
        if (nativeRetryAttempt >= BACKOFF_DELAYS_MS.length) {
            settlePendingNativeCallbacks(false, null, "Native ad retry window exhausted");
            return;
        }
        if (!isLoadingNative.compareAndSet(false, true)) {
            return;
        }
        transitionFormatState(FORMAT_NATIVE, AdLifecycleState.LOADING);
        recordFormatRequest(FORMAT_NATIVE, appContext);
        AdLoader adLoader = new AdLoader.Builder(appContext, BuildConfig.ADMOB_NATIVE_UNIT_ID)
            .forNativeAd(nativeAd -> {
                isLoadingNative.set(false);
                nativeRetryAttempt = 0;
                nativeExhaustedAtMs = 0L;
                if (activeNativeAd != null) {
                    activeNativeAd.destroy();
                }
                activeNativeAd = nativeAd;
                nativeLoadedAtMs = System.currentTimeMillis();
                recordFormatMatchedLoaded(FORMAT_NATIVE, appContext);
                recordResponseInfo(FORMAT_NATIVE, nativeAd.getResponseInfo());
                transitionFormatState(FORMAT_NATIVE, AdLifecycleState.LOADED);
                Activity uiAct = activeNativeActivityRef != null ? activeNativeActivityRef.get() : null;
                if (nativeUiActive && uiAct != null && !uiAct.isFinishing() && !uiAct.isDestroyed()) {
                    attachNativeAdUiIfActive(uiAct, nativeAd);
                }
                listener.onNativeAdLoaded(nativeAd);
                settlePendingNativeCallbacks(true, nativeAd, null);
            })
            .withAdListener(new AdListener() {
                @Override
                public void onAdImpression() {
                    recordFormatImpression(FORMAT_NATIVE, appContext);
                }

                @Override
                public void onAdClicked() {
                    recordFormatClick(FORMAT_NATIVE, appContext);
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    isLoadingNative.set(false);
                    transitionFormatState(FORMAT_NATIVE, AdLifecycleState.FAILED);
                    recordLoadError("Native", loadAdError);
                    settlePendingNativeCallbacks(
                        false,
                        null,
                        "Native (" + loadAdError.getCode() + "): " + loadAdError.getMessage()
                    );
                    if (isPermanentLoadError(loadAdError.getCode())) {
                        nativeExhaustedAtMs = 0L;
                        nativeRetryAttempt = BACKOFF_DELAYS_MS.length;
                        Log.w(TAG, "Native permanent config/account error (" + loadAdError.getCode() + "); stopping retries.");
                        return;
                    }
                    int attempt = nativeRetryAttempt++;
                    if (attempt >= BACKOFF_DELAYS_MS.length) {
                        nativeExhaustedAtMs = System.currentTimeMillis();
                    } else {
                        scheduleBackoffRetry(FORMAT_NATIVE, attempt, () -> loadNativeAd(appContext, listener));
                    }
                }
            })
            .withNativeAdOptions(new NativeAdOptions.Builder().build())
            .build();
        adLoader.loadAd(new AdRequest.Builder().build());
    }

    public void loadNativeAdData(@NonNull Context context, @NonNull NativeAdDataCallback callback) {
        Context appContext = context.getApplicationContext();
        hydrateRuntimeConfigIfNeeded(appContext);
        if (!runtimeAdsEnabled || !runtimeNativeEnabled) {
            callback.onResult(false, null, "Native ads disabled by admin configuration");
            return;
        }
        if (activeNativeAd != null && isFresh(nativeLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            callback.onResult(true, activeNativeAd, null);
            return;
        }
        if (activeNativeAd != null) {
            activeNativeAd.destroy();
            activeNativeAd = null;
            nativeLoadedAtMs = 0L;
        }
        if (!canRequestAds() || !isNetworkAvailable(appContext)) {
            callback.onResult(false, null, "Consent or network unavailable");
            return;
        }
        pendingNativeCallbacks.add(callback);
        nativeRetryAttempt = 0;
        nativeExhaustedAtMs = 0L;
        loadNativeAd(appContext, nativeAd -> {
            // Pending callbacks are settled cleanly inside loadNativeAd's onNativeAdLoaded/onAdFailedToLoad
        });
    }

    public void registerNativeHost(@NonNull Activity activity, @Nullable ViewGroup container) {
        activeNativeActivityRef = new WeakReference<>(activity);
        if (container != null) {
            activeNativeContainerRef = new WeakReference<>(container);
            container.setVisibility(View.GONE);
        }
    }

    public void setNativeUiActive(boolean active) {
        nativeUiActive = active;
        ViewGroup container = activeNativeContainerRef != null ? activeNativeContainerRef.get() : null;
        Activity activity = activeNativeActivityRef != null ? activeNativeActivityRef.get() : null;
        if (!active) {
            if (container != null) {
                container.setVisibility(View.GONE);
            }
            return;
        }
        if (container != null && activity != null && !activity.isFinishing() && !activity.isDestroyed()) {
            if (activeNativeAd != null && isFresh(nativeLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
                renderNativeAdIntoContainer(activity, container, activeNativeAd);
            } else {
                reloadActiveNativeIfNeeded(activity.getApplicationContext());
            }
        }
    }

    public boolean attachNativeAdUiIfActive(@NonNull Activity activity, @NonNull NativeAd nativeAd) {
        ViewGroup container = activeNativeContainerRef != null ? activeNativeContainerRef.get() : null;
        if (!nativeUiActive || container == null || activity.isFinishing() || activity.isDestroyed()) {
            return false;
        }
        if (container.getVisibility() == View.VISIBLE
            && container.getChildCount() > 0
            && renderedNativeAdRef != null
            && renderedNativeAdRef.get() == nativeAd) {
            return true;
        }
        renderNativeAdIntoContainer(activity, container, nativeAd);
        return true;
    }

    public void hideNativeAdContainer() {
        nativeUiActive = false;
        renderedNativeAdRef = null;
        ViewGroup container = activeNativeContainerRef != null ? activeNativeContainerRef.get() : null;
        if (container != null) {
            container.setVisibility(View.GONE);
            container.removeAllViews();
        }
    }

    private void reloadActiveNativeIfNeeded(@NonNull Context appContext) {
        if (!canRequestAds() || !isNetworkAvailable(appContext) || !isSdkInitialized.get()) return;
        if (activeNativeAd != null && isFresh(nativeLoadedAtMs, FULLSCREEN_EXPIRATION_MS)) {
            Activity act = activeNativeActivityRef != null ? activeNativeActivityRef.get() : null;
            if (nativeUiActive && act != null && !act.isFinishing() && !act.isDestroyed()) {
                attachNativeAdUiIfActive(act, activeNativeAd);
            }
            return;
        }
        if (activeNativeAd != null) {
            activeNativeAd.destroy();
            activeNativeAd = null;
            nativeLoadedAtMs = 0L;
        }
        if (nativeRetryAttempt >= BACKOFF_DELAYS_MS.length) return;
        NativeAd.OnNativeAdLoadedListener listener = activeNativeListener;
        if (listener != null) {
            loadNativeAd(appContext, listener);
        } else {
            loadNativeAd(appContext, nativeAd -> {
                Activity act = activeNativeActivityRef != null ? activeNativeActivityRef.get() : null;
                if (nativeUiActive && act != null && !act.isFinishing() && !act.isDestroyed()) {
                    attachNativeAdUiIfActive(act, nativeAd);
                }
            });
        }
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

        headlineView.setText(nativeAd.getHeadline() != null ? nativeAd.getHeadline() : "Sponsored");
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

        if (nativeAd.getIcon() != null && nativeAd.getIcon().getDrawable() != null) {
            iconView.setVisibility(View.VISIBLE);
            iconView.setImageDrawable(nativeAd.getIcon().getDrawable());
            adView.setIconView(iconView);
        } else {
            iconView.setVisibility(View.GONE);
        }

        if (nativeAd.getAdvertiser() != null) {
            advertiserView.setVisibility(View.VISIBLE);
            advertiserView.setText(nativeAd.getAdvertiser());
            adView.setAdvertiserView(advertiserView);
        } else {
            advertiserView.setVisibility(View.GONE);
        }

        adView.setNativeAd(nativeAd);
        container.removeAllViews();
        container.addView(adView);
        container.setVisibility(View.VISIBLE);
        renderedNativeAdRef = new WeakReference<>(nativeAd);
    }

    public void destroyNativeAd() {
        settlePendingNativeCallbacks(false, null, "Native ad controller destroyed");
        hideNativeAdContainer();
        if (activeNativeAd != null) {
            activeNativeAd.destroy();
            activeNativeAd = null;
        }
        nativeLoadedAtMs = 0L;
        isLoadingNative.set(false);
        transitionFormatState(FORMAT_NATIVE, AdLifecycleState.DISMISSED);
    }

    public void destroyAll() {
        mainHandler.removeCallbacksAndMessages(RETRY_TOKEN);
        mainHandler.removeCallbacksAndMessages(CONSENT_RETRY_TOKEN);
        pendingInterstitialRequest = null;
        pendingRewardedRequest = null;
        pendingRewardedInterstitialRequest = null;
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
                return activeNativeAd != null && isFresh(nativeLoadedAtMs, FULLSCREEN_EXPIRATION_MS);
            default:
                return false;
        }
    }

    private void scheduleBackoffRetry(@NonNull String format, int attemptIndex, @NonNull Runnable retryAction) {
        if (attemptIndex >= BACKOFF_DELAYS_MS.length) {
            Log.i(TAG, "Max backoff attempts reached for current window; waiting for cooldown, foreground, or network recovery.");
            return;
        }
        long baseMs = BACKOFF_DELAYS_MS[attemptIndex];
        double jitter = ThreadLocalRandom.current().nextDouble(0.8d, 1.2d);
        long delayMs = Math.max(1000L, Math.round(baseMs * jitter));
        FormatDiagnosticState diag = getOrCreateDiag(format);
        diag.retryCount = attemptIndex + 1;
        diag.nextRetryAtMs = System.currentTimeMillis() + delayMs;
        HandlerCompat.postDelayed(mainHandler, retryAction, RETRY_TOKEN, delayMs);
    }

    @NonNull
    public String getDiagnosticsJson() {
        try {
            hydrateCountersFromPrefs(null);
            JSONObject obj = new JSONObject();
            obj.put("sdkInitialized", isSdkInitialized.get());
            obj.put("canRequestAds", canRequestAds());
            obj.put("umpStatus", umpStatus);
            obj.put("lastUmpErrorCode", lastUmpErrorCode);
            obj.put("lastUmpErrorMessage", lastUmpErrorMessage);
            obj.put("workflowBusy", isWorkflowBusy());
            obj.put("testMode", BuildConfig.IS_ADMOB_TEST_MODE);
            obj.put("appVersion", BuildConfig.VERSION_NAME);
            obj.put("deviceModel", Build.MODEL != null ? Build.MODEL : "unknown");
            obj.put("androidVersion", Build.VERSION.RELEASE != null ? Build.VERSION.RELEASE : "unknown");
            obj.put("androidSdk", Build.VERSION.SDK_INT);
            obj.put("mediationAdapterCount", mediationAdapterCount);
            obj.put("mediationAdaptersReady", mediationAdaptersReady);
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
                fObj.put("unitFormatValid", d.unitFormatValid);
                fObj.put("unitProductionConfigured", d.unitProductionConfigured);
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
                fObj.put("adSourceName", d.adSourceName);
                fObj.put("adSourceId", d.adSourceId);
                fObj.put("adapterClassName", d.adapterClassName);
                fObj.put("loadLatencyMs", d.loadLatencyMs);
                fObj.put("responseId", d.responseId);
                fObj.put("mediationSummary", d.mediationSummary);
                fObj.put("requests", d.requests);
                fObj.put("matched", d.matched);
                fObj.put("loaded", d.loaded);
                fObj.put("impressions", d.impressions);
                fObj.put("clicks", d.clicks);
                fObj.put("noFill", d.noFill);
                fObj.put("loadErrors", d.loadErrors);
                fObj.put("showErrors", d.showErrors);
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
            obj.put("ssvUserIdAttached", currentUserUid != null && !currentUserUid.isEmpty());
            obj.put("ssvCallbackPath", "/api/v1/admob/ssv");
            obj.put("runtimeAdsEnabled", runtimeAdsEnabled);
            obj.put("runtimeBannersEnabled", runtimeBannersEnabled);
            obj.put("runtimeNativeEnabled", runtimeNativeEnabled);
            obj.put("runtimeInterstitialsEnabled", runtimeInterstitialsEnabled);
            obj.put("runtimeRewardedEnabled", runtimeRewardedEnabled);
            obj.put("runtimeBannerPosition", runtimeBannerPosition);
            obj.put("runtimeInterstitialCooldownMs", runtimeInterstitialCooldownMs);
            obj.put("runtimeAppOpenCooldownMs", runtimeAppOpenCooldownMs);
            obj.put("runtimeMaxInterstitialPerDay", runtimeMaxInterstitialPerDay);
            obj.put("runtimeMaxRewardedPerDay", runtimeMaxRewardedPerDay);
            return obj.toString();
        } catch (Exception e) {
            return "{}";
        }
    }
}
