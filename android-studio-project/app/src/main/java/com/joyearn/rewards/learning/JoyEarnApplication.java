package com.joyearn.rewards.learning;

import android.app.Activity;
import android.app.Application;
import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkRequest;
import android.os.Build;
import android.os.Bundle;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.lifecycle.DefaultLifecycleObserver;
import androidx.lifecycle.LifecycleOwner;
import androidx.lifecycle.ProcessLifecycleOwner;

/**
 * Application lifecycle & network recovery coordinator for JoyEarn Smart Ads Engine.
 * Handles App Open Ads on foreground resume and automatic ad recovery when network reconnects.
 */
public class JoyEarnApplication extends Application
    implements Application.ActivityLifecycleCallbacks, DefaultLifecycleObserver {

    @Nullable
    private Activity currentActivity;
    private boolean hasCompletedInitialLaunch = false;

    @Override
    public void onCreate() {
        super.onCreate();
        registerActivityLifecycleCallbacks(this);
        ProcessLifecycleOwner.get().getLifecycle().addObserver(this);
        registerNetworkRecoveryCallback();
    }

    @Override
    public void onStart(@NonNull LifecycleOwner owner) {
        if (hasCompletedInitialLaunch) {
            JoyEarnAdsController.getInstance().onAppForegrounded(currentActivity);
        } else {
            hasCompletedInitialLaunch = true;
        }
    }

    private void registerNetworkRecoveryCallback() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return;

        ConnectivityManager.NetworkCallback networkCallback = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onAvailable(@NonNull Network network) {
                JoyEarnAdsController.getInstance().onNetworkAvailable(getApplicationContext());
            }
        };

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                cm.registerDefaultNetworkCallback(networkCallback);
            } else {
                NetworkRequest request = new NetworkRequest.Builder()
                    .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                    .build();
                cm.registerNetworkCallback(request, networkCallback);
            }
        } catch (Exception ignored) {
            // Device restricts network callback registration
        }
    }

    @Override
    public void onActivityCreated(@NonNull Activity activity, @Nullable Bundle savedInstanceState) {}

    @Override
    public void onActivityStarted(@NonNull Activity activity) {
        currentActivity = activity;
    }

    @Override
    public void onActivityResumed(@NonNull Activity activity) {
        currentActivity = activity;
    }

    @Override
    public void onActivityPaused(@NonNull Activity activity) {}

    @Override
    public void onActivityStopped(@NonNull Activity activity) {}

    @Override
    public void onActivitySaveInstanceState(@NonNull Activity activity, @NonNull Bundle outState) {}

    @Override
    public void onActivityDestroyed(@NonNull Activity activity) {
        if (currentActivity == activity) {
            currentActivity = null;
        }
    }
}
