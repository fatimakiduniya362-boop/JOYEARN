package com.joyearn.rewards.learning;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.provider.MediaStore;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import java.util.Arrays;

/**
 * Enforces strict separation between Camera capture and Gallery video picking in Android WebView:
 * - CAMERA (<input capture> or getUserMedia) ALWAYS routes to real CameraX / system Camera.
 * - GALLERY (<input type="file" accept="video/*"> without capture) ALWAYS routes to system Picker.
 */
public class JoyEarnWebChromeClient extends WebChromeClient {

    public interface FileChooserHost {
        void launchCameraCapture(@NonNull ValueCallback<Uri[]> callback, boolean isVideo);
        void launchGalleryPicker(@NonNull ValueCallback<Uri[]> callback, @NonNull String[] acceptTypes);
        void requestCameraAudioPermissions(@NonNull PermissionRequest request);
    }

    private final Activity activity;
    private final FileChooserHost host;

    public JoyEarnWebChromeClient(@NonNull Activity activity, @NonNull FileChooserHost host) {
        this.activity = activity;
        this.host = host;
    }

    @Override
    public void onPermissionRequest(final PermissionRequest request) {
        if (request == null) {
            return;
        }
        Uri origin = request.getOrigin();
        String originScheme = origin != null ? origin.getScheme() : null;
        String originHost = origin != null ? origin.getHost() : null;
        String appHost = Uri.parse(JoyEarnWebViewActivity.APP_ORIGIN).getHost();
        boolean isTrustedOrigin =
            "file".equalsIgnoreCase(originScheme) ||
            (originHost != null && (
                originHost.endsWith(".workers.dev") ||
                originHost.endsWith(".pages.dev") ||
                originHost.endsWith(".web.app") ||
                originHost.endsWith(".firebaseapp.com") ||
                originHost.equals("appassets.androidplatform.net") ||
                originHost.equals(appHost) ||
                originHost.equals("localhost") ||
                originHost.equals("127.0.0.1")
            ));
        if (!isTrustedOrigin) {
            request.deny();
            return;
        }
        activity.runOnUiThread(() -> host.requestCameraAudioPermissions(request));
    }

    @Override
    public boolean onShowFileChooser(
        WebView webView,
        ValueCallback<Uri[]> filePathCallback,
        FileChooserParams fileChooserParams
    ) {
        if (filePathCallback == null) {
            return false;
        }

        // Strict root-cause fix: Camera capture params MUST NEVER open Gallery!
        if (fileChooserParams != null && fileChooserParams.isCaptureEnabled()) {
            String[] acceptTypes = fileChooserParams.getAcceptTypes();
            boolean wantsVideo = acceptTypes == null
                || acceptTypes.length == 0
                || Arrays.stream(acceptTypes).anyMatch(t -> t != null && t.contains("video"));
            host.launchCameraCapture(filePathCallback, wantsVideo);
            return true;
        }

        String[] acceptTypes = (fileChooserParams != null && fileChooserParams.getAcceptTypes() != null)
            ? fileChooserParams.getAcceptTypes()
            : new String[]{"video/*"};
        host.launchGalleryPicker(filePathCallback, acceptTypes);
        return true;
    }

    @NonNull
    public static Intent buildSystemPhotoCameraIntent(@Nullable Uri outputUri) {
        Intent intent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
        if (outputUri != null) {
            intent.putExtra(MediaStore.EXTRA_OUTPUT, outputUri);
            intent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        }
        return intent;
    }

    @NonNull
    public static Intent buildSystemVideoCameraIntent(@Nullable Uri outputUri) {
        Intent intent = new Intent(MediaStore.ACTION_VIDEO_CAPTURE);
        intent.putExtra(MediaStore.EXTRA_DURATION_LIMIT, 60);
        intent.putExtra(MediaStore.EXTRA_VIDEO_QUALITY, 1);
        if (outputUri != null) {
            intent.putExtra(MediaStore.EXTRA_OUTPUT, outputUri);
            intent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        }
        return intent;
    }

    @NonNull
    public static Intent buildSystemGalleryVideoPickerIntent() {
        Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("video/*");
        intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
            "video/mp4", "video/quicktime", "video/webm", "video/3gpp"
        });
        return intent;
    }
}
