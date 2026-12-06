package com.joyearn.rewards.learning;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.util.Range;
import android.view.MotionEvent;
import android.view.ScaleGestureDetector;
import android.view.View;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.widget.VideoView;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.OptIn;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.camera.core.Camera;
import androidx.camera.core.CameraSelector;
import androidx.camera.core.ExperimentalGetImage;
import androidx.camera.core.ExposureState;
import androidx.camera.core.FocusMeteringAction;
import androidx.camera.core.ImageAnalysis;
import androidx.camera.core.ImageCapture;
import androidx.camera.core.ImageCaptureException;
import androidx.camera.core.MeteringPoint;
import androidx.camera.core.Preview;
import androidx.camera.core.ZoomState;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.camera.video.FileOutputOptions;
import androidx.camera.video.PendingRecording;
import androidx.camera.video.Quality;
import androidx.camera.video.QualitySelector;
import androidx.camera.video.Recorder;
import androidx.camera.video.Recording;
import androidx.camera.video.VideoCapture;
import androidx.camera.video.VideoRecordEvent;
import androidx.camera.view.PreviewView;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;

import com.google.common.util.concurrent.ListenableFuture;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.face.FaceDetection;
import com.google.mlkit.vision.face.FaceDetector;
import com.google.mlkit.vision.face.FaceDetectorOptions;

import java.io.File;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Native CameraX + on-device ML Kit face landmark camera for JoyEarn.
 * Provides live hardware controls: video capture with pause/resume, photo capture,
 * front/rear lens flip with fallback, torch flash, pinch & button zoom, exposure control,
 * tap-to-focus metering, and 100% local face-detection status.
 */
public class NativeCameraActivity extends AppCompatActivity {

    public static final String EXTRA_CAPTURE_MODE = "joyearn_capture_mode";
    public static final String EXTRA_LENS_FACING = "joyearn_lens_facing";
    public static final String EXTRA_RESULT_URI = "joyearn_result_uri";
    public static final String EXTRA_MIME_TYPE = "joyearn_mime_type";

    private static final String PREFS_CAMERA_PERM = "joyearn_camera_perm_prefs";
    private static final String KEY_CAM_REQUESTED = "camera_perm_requested";
    private static final String KEY_CAM_PERM_BLOCKED = "camera_perm_blocked";

    private PreviewView previewView;
    private TextView txtTimer;
    private TextView txtFaceStatus;
    private Button btnFlashToggle;
    private Button btnZoomToggle;
    private Button btnExposureToggle;
    private Button btnPauseResume;
    private Button btnRecordToggle;
    private Button btnSnapPhoto;
    private FrameLayout reviewOverlay;
    private ImageView reviewImageView;
    private VideoView reviewVideoView;
    private LinearLayout permissionBlockedOverlay;
    private TextView txtPermissionTitle;
    private TextView txtPermissionDesc;
    private Button btnRetryCameraPermission;
    private File pendingMediaFile;
    private Uri pendingMediaUri;
    private String pendingMediaMimeType = "image/jpeg";
    private String initialCaptureMode = "video";

    private Camera camera;
    private ProcessCameraProvider cameraProvider;
    private ImageCapture imageCapture;
    private VideoCapture<Recorder> videoCapture;
    private Recording activeRecording;
    private FaceDetector faceDetector;
    private ExecutorService cameraExecutor;
    private final AtomicBoolean isClosing = new AtomicBoolean(false);

    private int lensFacing = CameraSelector.LENS_FACING_FRONT;
    private boolean flashEnabled = false;
    private boolean isRecording = false;
    private boolean isPaused = false;
    private int elapsedSeconds = 0;
    private float currentZoomRatio = 1.0f;
    private int currentExposureIndex = 0;

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final Runnable timerRunnable = new Runnable() {
        @Override
        public void run() {
            if (!isRecording || isPaused) return;
            elapsedSeconds++;
            int mins = elapsedSeconds / 60;
            int secs = elapsedSeconds % 60;
            txtTimer.setText(String.format(Locale.US, "REC %02d:%02d / 01:00", mins, secs));
            if (elapsedSeconds >= 60) {
                stopVideoRecording();
            } else {
                mainHandler.postDelayed(this, 1000);
            }
        }
    };

    private final ActivityResultLauncher<String[]> permissionLauncher =
        registerForActivityResult(new ActivityResultContracts.RequestMultiplePermissions(), result -> {
            boolean camGranted = Boolean.TRUE.equals(result.get(Manifest.permission.CAMERA))
                || hasRequiredPermissions();
            SharedPreferences prefs = getSharedPreferences(PREFS_CAMERA_PERM, MODE_PRIVATE);
            if (camGranted) {
                prefs.edit()
                    .putBoolean(KEY_CAM_REQUESTED, true)
                    .putBoolean(KEY_CAM_PERM_BLOCKED, false)
                    .apply();
                hidePermissionBlockedUi();
                startCamera();
            } else {
                boolean permanentlyBlocked = !ActivityCompat.shouldShowRequestPermissionRationale(
                    this,
                    Manifest.permission.CAMERA
                );
                prefs.edit()
                    .putBoolean(KEY_CAM_REQUESTED, true)
                    .putBoolean(KEY_CAM_PERM_BLOCKED, permanentlyBlocked)
                    .apply();
                showPermissionBlockedUi(permanentlyBlocked);
            }
        });

    @SuppressLint("ClickableViewAccessibility")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_native_camera);

        previewView = findViewById(R.id.cameraPreviewView);
        txtTimer = findViewById(R.id.txtCameraTimer);
        txtFaceStatus = findViewById(R.id.txtFaceStatus);
        btnFlashToggle = findViewById(R.id.btnFlashToggle);
        btnZoomToggle = findViewById(R.id.btnZoomToggle);
        btnExposureToggle = findViewById(R.id.btnExposureToggle);
        btnPauseResume = findViewById(R.id.btnPauseResume);
        btnRecordToggle = findViewById(R.id.btnRecordToggle);
        btnSnapPhoto = findViewById(R.id.btnSnapPhoto);
        reviewOverlay = findViewById(R.id.reviewOverlay);
        reviewImageView = findViewById(R.id.reviewImageView);
        reviewVideoView = findViewById(R.id.reviewVideoView);
        permissionBlockedOverlay = findViewById(R.id.permissionBlockedOverlay);
        txtPermissionTitle = findViewById(R.id.txtPermissionTitle);
        txtPermissionDesc = findViewById(R.id.txtPermissionDesc);
        Button btnOpenCameraSettings = findViewById(R.id.btnOpenCameraSettings);
        btnRetryCameraPermission = findViewById(R.id.btnRetryCameraPermission);
        Button btnCancelCameraPermission = findViewById(R.id.btnCancelCameraPermission);
        Button btnRetakeMedia = findViewById(R.id.btnRetakeMedia);
        Button btnAcceptMedia = findViewById(R.id.btnAcceptMedia);
        Button btnClose = findViewById(R.id.btnCloseCamera);
        Button btnSwitch = findViewById(R.id.btnSwitchLens);

        String reqMode = getIntent() != null ? getIntent().getStringExtra(EXTRA_CAPTURE_MODE) : null;
        if ("photo".equalsIgnoreCase(reqMode) || "video".equalsIgnoreCase(reqMode)) {
            initialCaptureMode = reqMode.toLowerCase(Locale.US);
        }
        String reqFacing = getIntent() != null ? getIntent().getStringExtra(EXTRA_LENS_FACING) : null;
        if ("environment".equalsIgnoreCase(reqFacing) || "back".equalsIgnoreCase(reqFacing)) {
            lensFacing = CameraSelector.LENS_FACING_BACK;
        } else if ("user".equalsIgnoreCase(reqFacing) || "front".equalsIgnoreCase(reqFacing)) {
            lensFacing = CameraSelector.LENS_FACING_FRONT;
        }

        if ("photo".equals(initialCaptureMode)) {
            txtTimer.setText("PHOTO");
            btnSnapPhoto.setAlpha(1.0f);
            btnRecordToggle.setAlpha(0.82f);
        }

        cameraExecutor = Executors.newSingleThreadExecutor();
        faceDetector = FaceDetection.getClient(
            new FaceDetectorOptions.Builder()
                .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_FAST)
                .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_ALL)
                .build()
        );

        ScaleGestureDetector scaleGestureDetector = new ScaleGestureDetector(
            this,
            new ScaleGestureDetector.SimpleOnScaleGestureListener() {
                @Override
                public boolean onScale(@NonNull ScaleGestureDetector detector) {
                    if (camera == null) return false;
                    ZoomState zoomState = camera.getCameraInfo().getZoomState().getValue();
                    if (zoomState == null) return false;
                    float next = currentZoomRatio * detector.getScaleFactor();
                    applyZoomRatio(next);
                    return true;
                }
            }
        );

        previewView.setOnTouchListener((v, event) -> {
            scaleGestureDetector.onTouchEvent(event);
            if (!scaleGestureDetector.isInProgress() && event.getAction() == MotionEvent.ACTION_UP) {
                triggerTapToFocus(event.getX(), event.getY());
            }
            return true;
        });

        btnClose.setOnClickListener(v -> {
            discardPendingMedia();
            setResult(RESULT_CANCELED);
            finish();
        });
        btnSwitch.setOnClickListener(v -> {
            if (isRecording) return;
            lensFacing = (lensFacing == CameraSelector.LENS_FACING_FRONT)
                ? CameraSelector.LENS_FACING_BACK
                : CameraSelector.LENS_FACING_FRONT;
            flashEnabled = false;
            currentZoomRatio = 1.0f;
            currentExposureIndex = 0;
            btnFlashToggle.setText("Flash Off");
            btnZoomToggle.setText("1.0x");
            btnExposureToggle.setText("EV 0");
            startCamera();
        });
        btnFlashToggle.setOnClickListener(v -> toggleFlash());
        btnZoomToggle.setOnClickListener(v -> cycleZoom());
        btnExposureToggle.setOnClickListener(v -> cycleExposure());
        btnPauseResume.setOnClickListener(v -> togglePauseResumeRecording());
        btnRecordToggle.setOnClickListener(v -> {
            if (isRecording) {
                stopVideoRecording();
            } else {
                startVideoRecording();
            }
        });
        btnSnapPhoto.setOnClickListener(v -> capturePhoto());
        btnRetakeMedia.setOnClickListener(v -> discardPendingMedia());
        btnAcceptMedia.setOnClickListener(v -> acceptPendingMedia());

        if (btnOpenCameraSettings != null) {
            btnOpenCameraSettings.setOnClickListener(v -> {
                try {
                    Intent settingsIntent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                    settingsIntent.setData(Uri.fromParts("package", getPackageName(), null));
                    settingsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(settingsIntent);
                } catch (Exception ignored) {
                    Toast.makeText(this, "Open Android Settings -> Apps -> JoyEarn -> Permissions.", Toast.LENGTH_LONG).show();
                }
            });
        }
        if (btnRetryCameraPermission != null) {
            btnRetryCameraPermission.setOnClickListener(v -> {
                if (hasRequiredPermissions()) {
                    hidePermissionBlockedUi();
                    startCamera();
                } else {
                    permissionLauncher.launch(new String[]{
                        Manifest.permission.CAMERA,
                        Manifest.permission.RECORD_AUDIO
                    });
                }
            });
        }
        if (btnCancelCameraPermission != null) {
            btnCancelCameraPermission.setOnClickListener(v -> {
                setResult(RESULT_CANCELED);
                finish();
            });
        }

        if (hasRequiredPermissions()) {
            SharedPreferences prefs = getSharedPreferences(PREFS_CAMERA_PERM, MODE_PRIVATE);
            prefs.edit().putBoolean(KEY_CAM_PERM_BLOCKED, false).apply();
            hidePermissionBlockedUi();
            startCamera();
        } else {
            SharedPreferences prefs = getSharedPreferences(PREFS_CAMERA_PERM, MODE_PRIVATE);
            boolean wasRequested = prefs.getBoolean(KEY_CAM_REQUESTED, false);
            boolean wasBlocked = prefs.getBoolean(KEY_CAM_PERM_BLOCKED, false)
                || (wasRequested && !ActivityCompat.shouldShowRequestPermissionRationale(this, Manifest.permission.CAMERA));
            if (wasBlocked) {
                prefs.edit().putBoolean(KEY_CAM_PERM_BLOCKED, true).apply();
                showPermissionBlockedUi(true);
            } else {
                prefs.edit().putBoolean(KEY_CAM_REQUESTED, true).apply();
                permissionLauncher.launch(new String[]{
                    Manifest.permission.CAMERA,
                    Manifest.permission.RECORD_AUDIO
                });
            }
        }
    }

    private void showPermissionBlockedUi(boolean permanentlyBlocked) {
        if (permissionBlockedOverlay == null) return;
        permissionBlockedOverlay.setVisibility(View.VISIBLE);
        if (txtPermissionTitle != null) {
            txtPermissionTitle.setText(
                permanentlyBlocked ? "Camera Permission Blocked" : "Camera Permission Needed"
            );
        }
        if (txtPermissionDesc != null) {
            txtPermissionDesc.setText(
                permanentlyBlocked
                    ? "Camera access is disabled in Android settings. Tap \"Open App Settings\" -> Permissions -> Camera -> Allow, then return here."
                    : "Allow Camera permission so you can capture photos and record videos."
            );
        }
        if (btnRetryCameraPermission != null) {
            btnRetryCameraPermission.setVisibility(permanentlyBlocked ? View.GONE : View.VISIBLE);
        }
    }

    private void hidePermissionBlockedUi() {
        if (permissionBlockedOverlay != null) {
            permissionBlockedOverlay.setVisibility(View.GONE);
        }
    }

    private boolean hasRequiredPermissions() {
        return ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
            == PackageManager.PERMISSION_GRANTED;
    }

    private void startCamera() {
        ListenableFuture<ProcessCameraProvider> cameraProviderFuture = ProcessCameraProvider.getInstance(this);
        cameraProviderFuture.addListener(() -> {
            if (isClosing.get() || isFinishing() || isDestroyed()) return;
            try {
                cameraProvider = cameraProviderFuture.get();
                bindCameraUseCases();
            } catch (Exception e) {
                Toast.makeText(this, "Unable to initialize camera hardware.", Toast.LENGTH_SHORT).show();
            }
        }, ContextCompat.getMainExecutor(this));
    }

    @OptIn(markerClass = ExperimentalGetImage.class)
    private void bindCameraUseCases() {
        if (cameraProvider == null || isClosing.get()) return;
        cameraProvider.unbindAll();

        CameraSelector preferredSelector = new CameraSelector.Builder()
            .requireLensFacing(lensFacing)
            .build();

        CameraSelector cameraSelector = preferredSelector;
        try {
            if (!cameraProvider.hasCamera(preferredSelector)) {
                int fallbackFacing = (lensFacing == CameraSelector.LENS_FACING_FRONT)
                    ? CameraSelector.LENS_FACING_BACK
                    : CameraSelector.LENS_FACING_FRONT;
                CameraSelector fallbackSelector = new CameraSelector.Builder()
                    .requireLensFacing(fallbackFacing)
                    .build();
                if (cameraProvider.hasCamera(fallbackSelector)) {
                    lensFacing = fallbackFacing;
                    cameraSelector = fallbackSelector;
                }
            }
        } catch (Exception ignored) {
            // Proceed with preferred selector
        }

        Preview preview = new Preview.Builder().build();
        preview.setSurfaceProvider(previewView.getSurfaceProvider());

        imageCapture = new ImageCapture.Builder()
            .setCaptureMode(ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY)
            .build();

        Recorder recorder = new Recorder.Builder()
            .setQualitySelector(QualitySelector.from(Quality.HD))
            .build();
        videoCapture = VideoCapture.withOutput(recorder);

        ImageAnalysis imageAnalysis = new ImageAnalysis.Builder()
            .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
            .build();
        imageAnalysis.setAnalyzer(cameraExecutor, imageProxy -> {
            if (isClosing.get() || imageProxy.getImage() == null) {
                imageProxy.close();
                return;
            }
            InputImage inputImage = InputImage.fromMediaImage(
                imageProxy.getImage(),
                imageProxy.getImageInfo().getRotationDegrees()
            );
            faceDetector.process(inputImage)
                .addOnSuccessListener(faces -> {
                    if (!isClosing.get()) {
                        runOnUiThread(() ->
                            txtFaceStatus.setText(faces.isEmpty()
                                ? "HD Camera Ready • Tap to focus"
                                : "AI Face Tracked • Tap to focus")
                        );
                    }
                })
                .addOnCompleteListener(task -> imageProxy.close());
        });

        camera = cameraProvider.bindToLifecycle(
            this,
            cameraSelector,
            preview,
            imageCapture,
            videoCapture,
            imageAnalysis
        );
        applyZoomRatio(currentZoomRatio);
    }

    private void triggerTapToFocus(float x, float y) {
        if (camera == null) return;
        MeteringPoint point = previewView.getMeteringPointFactory().createPoint(x, y);
        FocusMeteringAction action = new FocusMeteringAction.Builder(
            point,
            FocusMeteringAction.FLAG_AF | FocusMeteringAction.FLAG_AE
        ).setAutoCancelDuration(3, TimeUnit.SECONDS).build();
        camera.getCameraControl().startFocusAndMetering(action);
        txtFaceStatus.setText("Focus locked");
    }

    private void applyZoomRatio(float targetRatio) {
        if (camera == null) return;
        ZoomState zoomState = camera.getCameraInfo().getZoomState().getValue();
        if (zoomState == null) return;
        float clamped = Math.max(zoomState.getMinZoomRatio(), Math.min(zoomState.getMaxZoomRatio(), targetRatio));
        currentZoomRatio = clamped;
        camera.getCameraControl().setZoomRatio(clamped);
        btnZoomToggle.setText(String.format(Locale.US, "%.1fx", clamped));
    }

    private void cycleZoom() {
        if (currentZoomRatio < 1.4f) {
            applyZoomRatio(1.5f);
        } else if (currentZoomRatio < 1.9f) {
            applyZoomRatio(2.0f);
        } else {
            applyZoomRatio(1.0f);
        }
    }

    private void cycleExposure() {
        if (camera == null) return;
        ExposureState exposureState = camera.getCameraInfo().getExposureState();
        if (!exposureState.isExposureCompensationSupported()) {
            Toast.makeText(this, "Exposure control is unavailable on this lens.", Toast.LENGTH_SHORT).show();
            return;
        }
        Range<Integer> range = exposureState.getExposureCompensationRange();
        int step = Math.max(1, (range.getUpper() - range.getLower()) / 4);
        int next;
        if (currentExposureIndex == 0) {
            next = Math.min(range.getUpper(), step);
        } else if (currentExposureIndex > 0) {
            next = Math.max(range.getLower(), -step);
        } else {
            next = 0;
        }
        currentExposureIndex = next;
        camera.getCameraControl().setExposureCompensationIndex(next);
        btnExposureToggle.setText(next > 0 ? ("EV +" + next) : ("EV " + next));
    }

    private void toggleFlash() {
        if (camera == null || !camera.getCameraInfo().hasFlashUnit()) {
            Toast.makeText(this, "Flash is unavailable on this lens.", Toast.LENGTH_SHORT).show();
            return;
        }
        flashEnabled = !flashEnabled;
        camera.getCameraControl().enableTorch(flashEnabled);
        btnFlashToggle.setText(flashEnabled ? "Flash On" : "Flash Off");
    }

    private void startVideoRecording() {
        if (videoCapture == null || isRecording) return;

        File cameraDir = new File(getCacheDir(), "camera");
        if (!cameraDir.exists()) cameraDir.mkdirs();
        File outFile = new File(cameraDir, "joyearn_vid_" + System.currentTimeMillis() + ".mp4");
        FileOutputOptions outputOptions = new FileOutputOptions.Builder(outFile).build();

        PendingRecording pending = videoCapture.getOutput().prepareRecording(this, outputOptions);
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
            == PackageManager.PERMISSION_GRANTED) {
            pending.withAudioEnabled();
        }

        elapsedSeconds = 0;
        isRecording = true;
        isPaused = false;
        btnRecordToggle.setText("Stop Video");
        btnPauseResume.setText("Pause");
        btnPauseResume.setVisibility(View.VISIBLE);
        txtTimer.setText("REC 00:00 / 01:00");
        mainHandler.postDelayed(timerRunnable, 1000);

        activeRecording = pending.start(ContextCompat.getMainExecutor(this), event -> {
            if (event instanceof VideoRecordEvent.Pause) {
                isPaused = true;
                btnPauseResume.setText("Resume");
                mainHandler.removeCallbacks(timerRunnable);
            } else if (event instanceof VideoRecordEvent.Resume) {
                isPaused = false;
                btnPauseResume.setText("Pause");
                mainHandler.postDelayed(timerRunnable, 1000);
            } else if (event instanceof VideoRecordEvent.Finalize) {
                isRecording = false;
                isPaused = false;
                mainHandler.removeCallbacks(timerRunnable);
                btnRecordToggle.setText("Record Video");
                btnPauseResume.setVisibility(View.GONE);
                VideoRecordEvent.Finalize finalizeEvent = (VideoRecordEvent.Finalize) event;
                if (!finalizeEvent.hasError()) {
                    Uri contentUri = FileProvider.getUriForFile(
                        this,
                        getPackageName() + ".fileprovider",
                        outFile
                    );
                    showMediaReview(outFile, contentUri, true);
                } else {
                    outFile.delete();
                    Toast.makeText(this, "Recording failed. Please retry.", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void togglePauseResumeRecording() {
        if (activeRecording == null || !isRecording) return;
        if (isPaused) {
            activeRecording.resume();
        } else {
            activeRecording.pause();
        }
    }

    private void stopVideoRecording() {
        if (activeRecording != null) {
            activeRecording.stop();
            activeRecording = null;
        }
    }

    private void capturePhoto() {
        if (imageCapture == null || isRecording) return;
        File cameraDir = new File(getCacheDir(), "camera");
        if (!cameraDir.exists()) cameraDir.mkdirs();
        File photoFile = new File(cameraDir, "joyearn_img_" + System.currentTimeMillis() + ".jpg");
        ImageCapture.OutputFileOptions outputOptions = new ImageCapture.OutputFileOptions.Builder(photoFile).build();

        imageCapture.takePicture(outputOptions, ContextCompat.getMainExecutor(this),
            new ImageCapture.OnImageSavedCallback() {
                @Override
                public void onImageSaved(@NonNull ImageCapture.OutputFileResults outputFileResults) {
                    Uri contentUri = FileProvider.getUriForFile(
                        NativeCameraActivity.this,
                        getPackageName() + ".fileprovider",
                        photoFile
                    );
                    showMediaReview(photoFile, contentUri, false);
                }

                @Override
                public void onError(@NonNull ImageCaptureException exception) {
                    Toast.makeText(NativeCameraActivity.this, "Photo capture failed.", Toast.LENGTH_SHORT).show();
                }
            });
    }

    private void showMediaReview(@NonNull File file, @NonNull Uri uri, boolean isVideo) {
        if (isClosing.get() || isFinishing() || isDestroyed()) return;
        pendingMediaFile = file;
        pendingMediaUri = uri;
        pendingMediaMimeType = isVideo ? "video/mp4" : "image/jpeg";
        reviewOverlay.setVisibility(View.VISIBLE);
        if (isVideo) {
            reviewImageView.setVisibility(View.GONE);
            reviewImageView.setImageDrawable(null);
            reviewVideoView.setVisibility(View.VISIBLE);
            reviewVideoView.setVideoURI(uri);
            reviewVideoView.setOnPreparedListener(mp -> {
                mp.setLooping(true);
                reviewVideoView.start();
            });
        } else {
            reviewVideoView.stopPlayback();
            reviewVideoView.setVisibility(View.GONE);
            reviewImageView.setVisibility(View.VISIBLE);
            reviewImageView.setImageURI(uri);
        }
    }

    private void discardPendingMedia() {
        try {
            if (reviewVideoView != null) {
                reviewVideoView.stopPlayback();
                reviewVideoView.setVisibility(View.GONE);
            }
            if (reviewImageView != null) {
                reviewImageView.setImageDrawable(null);
                reviewImageView.setVisibility(View.GONE);
            }
            if (reviewOverlay != null) {
                reviewOverlay.setVisibility(View.GONE);
            }
        } catch (Exception ignored) {
        }
        if (pendingMediaFile != null && pendingMediaFile.exists()) {
            //noinspection ResultOfMethodCallIgnored
            pendingMediaFile.delete();
        }
        pendingMediaFile = null;
        pendingMediaUri = null;
    }

    private void acceptPendingMedia() {
        if (pendingMediaUri == null) return;
        try {
            if (reviewVideoView != null) {
                reviewVideoView.stopPlayback();
            }
        } catch (Exception ignored) {
        }
        Intent result = new Intent();
        result.setData(pendingMediaUri);
        result.putExtra(EXTRA_RESULT_URI, pendingMediaUri.toString());
        result.putExtra(EXTRA_MIME_TYPE, pendingMediaMimeType);
        result.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        pendingMediaFile = null;
        pendingMediaUri = null;
        setResult(RESULT_OK, result);
        finish();
    }

    @Override
    protected void onResume() {
        super.onResume();
        JoyEarnAdsController.getInstance().setWorkflowBusy("camera", true);
        if (hasRequiredPermissions()) {
            SharedPreferences prefs = getSharedPreferences(PREFS_CAMERA_PERM, MODE_PRIVATE);
            prefs.edit().putBoolean(KEY_CAM_PERM_BLOCKED, false).apply();
            hidePermissionBlockedUi();
            if (cameraProvider == null) {
                startCamera();
            }
        }
    }

    @Override
    protected void onPause() {
        JoyEarnAdsController.getInstance().setWorkflowBusy("camera", false);
        if (reviewVideoView != null && reviewVideoView.isPlaying()) {
            reviewVideoView.pause();
        }
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        isClosing.set(true);
        JoyEarnAdsController.getInstance().setWorkflowBusy("camera", false);
        mainHandler.removeCallbacks(timerRunnable);
        if (activeRecording != null) {
            activeRecording.stop();
            activeRecording = null;
        }
        discardPendingMedia();
        if (cameraProvider != null) {
            cameraProvider.unbindAll();
        }
        if (faceDetector != null) {
            faceDetector.close();
        }
        if (cameraExecutor != null) {
            cameraExecutor.shutdown();
        }
        super.onDestroy();
    }
}
