package com.joyearn.rewards.learning;

import android.app.Activity;
import android.content.Context;
import android.os.CancellationSignal;
import android.text.TextUtils;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.credentials.exceptions.GetCredentialInterruptedException;
import androidx.credentials.exceptions.GetCredentialProviderConfigurationException;
import androidx.credentials.exceptions.GetCredentialUnsupportedException;
import androidx.credentials.exceptions.NoCredentialException;

import com.google.android.libraries.identity.googleid.GetGoogleIdOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException;

import org.json.JSONObject;

import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Native Android Google Sign-In using Jetpack Credential Manager & Google Identity Services.
 * Runs completely in-app (no Chrome redirect / no embedded WebView OAuth popup), exchanges
 * the returned Google ID token through Firebase Auth signInWithCredential so existing UIDs,
 * points, wallets, transactions, posts, and referrals are preserved without duplicates.
 *
 * Security notes:
 * - Never logs ID tokens, credentials, or user emails.
 * - Single-flight guard prevents duplicate concurrent credential prompts.
 * - Only delivers structured JSON payloads to JoyEarn's trusted WebView origin.
 */
final class JoyEarnCredentialAuthHelper {

    interface Callback {
        void onResult(@NonNull JSONObject payload);
    }

    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final AtomicBoolean inFlight = new AtomicBoolean(false);
    @Nullable
    private volatile CancellationSignal activeSignal;

    static boolean isConfigured(@Nullable String webClientId) {
        if (webClientId == null) return false;
        String clean = webClientId.trim();
        return !clean.isEmpty() && clean.endsWith(".apps.googleusercontent.com");
    }

    void signIn(
        @NonNull Activity activity,
        @Nullable String webClientId,
        @NonNull Callback callback
    ) {
        if (!isConfigured(webClientId)) {
            callback.onResult(buildErrorPayload(
                "invalid-oauth-client-id",
                "Google Sign-In is missing its Web OAuth Client ID configuration. Please update the app configuration and try again."
            ));
            return;
        }

        if (activity.isFinishing() || activity.isDestroyed()) {
            callback.onResult(buildCancelledPayload());
            return;
        }

        if (!inFlight.compareAndSet(false, true)) {
            // Duplicate tap while Credential Manager sheet is already active — ignore cleanly
            return;
        }

        final String serverClientId = webClientId.trim();
        final CancellationSignal signal = new CancellationSignal();
        activeSignal = signal;

        try {
            CredentialManager credentialManager = CredentialManager.create(activity);
            GetGoogleIdOption googleIdOption = new GetGoogleIdOption.Builder()
                .setFilterByAuthorizedAccounts(false)
                .setServerClientId(serverClientId)
                .setAutoSelectEnabled(false)
                .build();

            GetCredentialRequest request = new GetCredentialRequest.Builder()
                .addCredentialOption(googleIdOption)
                .build();

            credentialManager.getCredentialAsync(
                activity,
                request,
                signal,
                executor,
                new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                    @Override
                    public void onResult(@NonNull GetCredentialResponse response) {
                        clearInFlight(signal);
                        JSONObject payload = extractCredentialPayload(response);
                        callback.onResult(payload);
                    }

                    @Override
                    public void onError(@NonNull GetCredentialException e) {
                        clearInFlight(signal);
                        callback.onResult(mapCredentialException(e));
                    }
                }
            );
        } catch (Throwable err) {
            clearInFlight(signal);
            callback.onResult(buildErrorPayload(
                "credential-manager-unavailable",
                "Google Sign-In could not start on this device. Please try again."
            ));
        }
    }

    void clearCredentialState(@NonNull Context context) {
        try {
            CredentialManager credentialManager = CredentialManager.create(context.getApplicationContext());
            credentialManager.clearCredentialStateAsync(
                new ClearCredentialStateRequest(),
                null,
                executor,
                new CredentialManagerCallback<Void, ClearCredentialException>() {
                    @Override
                    public void onResult(Void result) {
                        // Cleared cleanly
                    }

                    @Override
                    public void onError(@NonNull ClearCredentialException e) {
                        // Non-fatal on sign-out
                    }
                }
            );
        } catch (Throwable ignored) {
        }
    }

    void cancelActiveRequest() {
        CancellationSignal signal = activeSignal;
        if (signal != null) {
            try {
                signal.cancel();
            } catch (Exception ignored) {
            }
        }
        clearInFlight(signal);
    }

    void shutdown() {
        cancelActiveRequest();
        executor.shutdownNow();
    }

    private void clearInFlight(@Nullable CancellationSignal signal) {
        if (signal == null || activeSignal == signal) {
            activeSignal = null;
        }
        inFlight.set(false);
    }

    @NonNull
    private static JSONObject extractCredentialPayload(@NonNull GetCredentialResponse response) {
        Credential credential = response.getCredential();
        if (credential instanceof CustomCredential
            && GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType())) {
            try {
                GoogleIdTokenCredential googleCred = GoogleIdTokenCredential.createFrom(credential.getData());
                String idToken = googleCred.getIdToken();
                if (TextUtils.isEmpty(idToken)) {
                    return buildErrorPayload(
                        "invalid-credential",
                        "Google Sign-In did not return a valid ID token. Please try again."
                    );
                }
                JSONObject ok = new JSONObject();
                ok.put("idToken", idToken);
                ok.put("provider", "credential_manager");
                return ok;
            } catch (GoogleIdTokenParsingException parseEx) {
                return buildErrorPayload(
                    "invalid-credential",
                    "Google returned an invalid sign-in credential. Please try again."
                );
            } catch (Exception ignored) {
                return buildErrorPayload(
                    "internal-error",
                    "Could not process your Google sign-in credential. Please try again."
                );
            }
        }
        return buildErrorPayload(
            "invalid-credential",
            "Unsupported Google sign-in credential type received. Please try again."
        );
    }

    @NonNull
    private static JSONObject mapCredentialException(@NonNull GetCredentialException e) {
        if (e instanceof GetCredentialCancellationException) {
            return buildCancelledPayload();
        }
        if (e instanceof GetCredentialInterruptedException) {
            return buildErrorPayload(
                "popup-closed-by-user",
                "Google sign-in was interrupted before finishing. Tap Continue with Google to try again."
            );
        }
        if (e instanceof NoCredentialException) {
            return buildErrorPayload(
                "no-google-account",
                "No Google account is available for sign-in on this device. Add a Google account in device Settings and try again."
            );
        }
        if (e instanceof GetCredentialUnsupportedException
            || e instanceof GetCredentialProviderConfigurationException) {
            return buildErrorPayload(
                "credential-manager-unavailable",
                "Google Sign-In is not supported by this device's Play Services configuration. Please update Google Play Services and try again."
            );
        }

        String raw = e.getMessage() != null ? e.getMessage().toLowerCase(Locale.US) : "";
        if (raw.contains("network") || raw.contains("timeout") || raw.contains("connection")) {
            return buildErrorPayload(
                "network-request-failed",
                "Network error while contacting Google Sign-In. Check your internet connection and try again."
            );
        }
        if (raw.contains("developer_error") || raw.contains("10:") || raw.contains("invalid client")) {
            return buildErrorPayload(
                "invalid-oauth-client-id",
                "Google Sign-In configuration mismatch detected (SHA-1 or Web Client ID). Please verify Firebase Android settings."
            );
        }
        if (raw.contains("cancel")) {
            return buildCancelledPayload();
        }
        return buildErrorPayload(
            "internal-error",
            "Google Sign-In could not complete right now. Please try again."
        );
    }

    @NonNull
    private static JSONObject buildCancelledPayload() {
        JSONObject payload = new JSONObject();
        try {
            payload.put("cancelled", true);
            payload.put("provider", "credential_manager");
        } catch (Exception ignored) {
        }
        return payload;
    }

    @NonNull
    private static JSONObject buildErrorPayload(@NonNull String errorCode, @NonNull String message) {
        JSONObject payload = new JSONObject();
        try {
            payload.put("errorCode", errorCode);
            payload.put("error", message);
            payload.put("provider", "credential_manager");
        } catch (Exception ignored) {
        }
        return payload;
    }
}
