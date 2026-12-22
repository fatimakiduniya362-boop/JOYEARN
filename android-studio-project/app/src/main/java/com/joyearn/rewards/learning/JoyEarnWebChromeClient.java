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
        default void launchGalleryPicker(
            @NonNull ValueCallback<Uri[]> callback,
            @NonNull String[] acceptTypes,
            boolean allowMultiple
        ) {
            launchGalleryPicker(callback, acceptTypes);
        }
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
        boolean allowMultiple = fileChooserParams != null
            && fileChooserParams.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE;
        host.launchGalleryPicker(filePathCallback, acceptTypes, allowMultiple);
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
        return buildSystemGalleryPickerIntent(new String[]{"video/*"});
    }

    /**
     * Builds the native Android system gallery picker strictly separated from Camera capture.
     * - API 33+ (Android 13+): uses MediaStore.ACTION_PICK_IMAGES (no broad storage permission required).
     * - API < 33: uses Intent.ACTION_GET_CONTENT with explicit MIME filtering.
     */
    @NonNull
    public static Intent buildSystemGalleryPickerIntent(@NonNull String[] acceptTypes) {
        return buildSystemGalleryPickerIntent(acceptTypes, false);
    }

    /**
     * Builds the native Android system picker strictly separated from Camera capture.
     * - Audio-only requests use ACTION_GET_CONTENT with audio MIME types.
     * - API 33+ (Android 13+): uses MediaStore.ACTION_PICK_IMAGES (no broad storage permission required),
     *   with EXTRA_PICK_IMAGES_MAX=10 when multi-photo selection is requested.
     * - API < 33: uses Intent.ACTION_GET_CONTENT with explicit MIME filtering and EXTRA_ALLOW_MULTIPLE.
     */
    @NonNull
    public static Intent buildSystemGalleryPickerIntent(@NonNull String[] acceptTypes, boolean allowMultiple) {
        boolean wantsImage = false;
        boolean wantsVideo = false;
        boolean wantsAudio = false;
        for (String raw : acceptTypes) {
            if (raw == null) continue;
            for (String token : raw.split(",")) {
                String lower = token.trim().toLowerCase();
                if (lower.isEmpty()) continue;
                if (lower.startsWith("image/") || lower.equals("image/*") || lower.contains(".jpg") || lower.contains(".jpeg") || lower.contains(".png") || lower.contains(".webp") || lower.contains(".gif") || lower.contains(".heic") || lower.contains(".heif")) {
                    wantsImage = true;
                }
                if (lower.startsWith("video/") || lower.equals("video/*") || lower.contains(".mp4") || lower.contains(".mov") || lower.contains(".webm") || lower.contains(".3gp") || lower.contains(".mkv")) {
                    wantsVideo = true;
                }
                if (lower.startsWith("audio/") || lower.equals("audio/*") || lower.contains(".mp3") || lower.contains(".m4a") || lower.contains(".wav") || lower.contains(".ogg") || lower.contains(".aac")) {
                    wantsAudio = true;
                }
            }
        }
        if (wantsAudio && !wantsImage && !wantsVideo) {
            Intent audioIntent = new Intent(Intent.ACTION_GET_CONTENT);
            audioIntent.addCategory(Intent.CATEGORY_OPENABLE);
            audioIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            audioIntent.setType("audio/*");
            audioIntent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
                "audio/mpeg", "audio/mp4", "audio/x-m4a", "audio/wav", "audio/ogg", "audio/aac", "audio/webm"
            });
            return audioIntent;
        }
        if (!wantsImage && !wantsVideo) {
            wantsImage = true;
            wantsVideo = true;
        }

        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.TIRAMISU) {
            Intent picker = new Intent(MediaStore.ACTION_PICK_IMAGES);
            picker.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            if (wantsImage && !wantsVideo) {
                picker.setType("image/*");
            } else if (wantsVideo && !wantsImage) {
                picker.setType("video/*");
            }
            // When both image & video are requested, leaving type unset on ACTION_PICK_IMAGES
            // lets Android 13+ Photo Picker show both photos and videos natively.
            if (allowMultiple) {
                picker.putExtra(MediaStore.EXTRA_PICK_IMAGES_MAX, 10);
            }
            return picker;
        }

        Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        if (allowMultiple) {
            intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        }
        if (wantsImage && !wantsVideo) {
            intent.setType("image/*");
            intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
                "image/jpeg", "image/png", "image/webp"
            });
        } else if (wantsVideo && !wantsImage) {
            intent.setType("video/*");
            intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
                "video/mp4", "video/quicktime", "video/webm", "video/3gpp"
            });
        } else {
            intent.setType("*/*");
            intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
                "image/jpeg", "image/png", "image/webp",
                "video/mp4", "video/quicktime", "video/webm", "video/3gpp"
            });
        }
        return intent;
    }
}
