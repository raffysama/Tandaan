
import cv2
import numpy as np
from pathlib import Path

from app.services.face_detection import FaceDetector
from app.services.face_validation import validate_single_face
from app.services.face_alignment import align_face


# --------------------------------------------------
# 1. Paths
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent

INPUT_PATH = PROJECT_DIR / "processed.png"
OUTPUT_PATH = BASE_DIR / "aligned-rgba-test.png"

MODEL_PATH = (
    PROJECT_DIR
    / "models"
    / "face_detection_yunet_2023mar.onnx"
)


# --------------------------------------------------
# 2. Check Required Files
# --------------------------------------------------

print("\nChecking required files...")

if not INPUT_PATH.exists():
    raise FileNotFoundError(
        f"Input image not found: {INPUT_PATH}"
    )

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"YuNet model not found: {MODEL_PATH}"
    )

print("Required files found.")


# --------------------------------------------------
# 3. Load Original RGBA Image
# --------------------------------------------------

print("\nLoading transparent image...")

image = cv2.imread(
    str(INPUT_PATH),
    cv2.IMREAD_UNCHANGED,
)

if image is None:
    raise ValueError("Failed to load processed.png.")

if image.ndim != 3 or image.shape[2] != 4:
    raise ValueError(
        f"Expected 4 channels (BGRA), got {image.shape}."
    )

height, width = image.shape[:2]

print(f"Original dimensions: {width}x{height}")
print(f"Original channels: {image.shape[2]}")


# --------------------------------------------------
# 4. Convert BGRA to BGR for Face Detection
# --------------------------------------------------

print("\nPreparing image for face detection...")

bgr_image = cv2.cvtColor(
    image,
    cv2.COLOR_BGRA2BGR,
)


# --------------------------------------------------
# 5. Initialize Face Detector
# --------------------------------------------------

print("\nLoading YuNet model...")

face_detector = FaceDetector(str(MODEL_PATH))

print("YuNet model loaded successfully.")


# --------------------------------------------------
# 6. Detect Face
# --------------------------------------------------

print("\nDetecting faces...")

faces = face_detector.detect(bgr_image)

print(f"Detected faces: {len(faces)}")


# --------------------------------------------------
# 7. Validate Single Face
# --------------------------------------------------

print("\nValidating face...")

validated_face = validate_single_face(faces)

print("Single face validation successful.")


# --------------------------------------------------
# 8. Calculate Original Eye Angle
# --------------------------------------------------

left_eye = validated_face[4:6]
right_eye = validated_face[6:8]

original_angle = float(
    np.degrees(
        np.arctan2(
            right_eye[1] - left_eye[1],
            right_eye[0] - left_eye[0],
        )
    )
)

print(f"Original eye angle: {original_angle:.4f} degrees")


# --------------------------------------------------
# 9. Align Face
# --------------------------------------------------

print("\nAligning face...")

aligned_image, rotation_angle = align_face(
    image,
    validated_face,
)

print("Face alignment completed successfully.")

aligned_height, aligned_width = aligned_image.shape[:2]

print(f"Aligned dimensions: {aligned_width}x{aligned_height}")
print(f"Rotation angle: {rotation_angle:.4f} degrees")
print(f"Output channels: {aligned_image.shape[2]}")


# --------------------------------------------------
# 10. Save Aligned Image
# --------------------------------------------------

print("\nSaving aligned image...")

success = cv2.imwrite(
    str(OUTPUT_PATH),
    aligned_image,
)

if not success:
    raise ValueError("Failed to save aligned image.")

print(f"Saved output: {OUTPUT_PATH}")


# --------------------------------------------------
# 11. Reload Saved Image
# --------------------------------------------------

print("\nReloading aligned image...")

saved_image = cv2.imread(
    str(OUTPUT_PATH),
    cv2.IMREAD_UNCHANGED,
)

if saved_image is None:
    raise ValueError("Failed to reload aligned image.")

if saved_image.ndim != 3 or saved_image.shape[2] != 4:
    raise ValueError("Output transparency was not preserved.")

print("BGRA output verification successful.")


# --------------------------------------------------
# 12. Verify Alpha Channel
# --------------------------------------------------

alpha = saved_image[:, :, 3]

alpha_min = int(alpha.min())
alpha_max = int(alpha.max())

transparent_pixels = int(
    np.count_nonzero(alpha == 0)
)

total_pixels = alpha.size

print("\nAlpha channel verification:")
print(f"Alpha minimum: {alpha_min}")
print(f"Alpha maximum: {alpha_max}")
print(f"Transparent pixels: {transparent_pixels}")
print(f"Total pixels: {total_pixels}")


# --------------------------------------------------
# 13. Post-Alignment Face Detection
# --------------------------------------------------

print("\nPost-alignment face verification...")

aligned_bgr = cv2.cvtColor(
    saved_image,
    cv2.COLOR_BGRA2BGR,
)

aligned_faces = face_detector.detect(aligned_bgr)

print(f"Faces detected after alignment: {len(aligned_faces)}")

aligned_angle = None

if len(aligned_faces) == 1:

    aligned_face = validate_single_face(aligned_faces)

    aligned_left_eye = aligned_face[4:6]
    aligned_right_eye = aligned_face[6:8]

    aligned_angle = float(
        np.degrees(
            np.arctan2(
                aligned_right_eye[1] - aligned_left_eye[1],
                aligned_right_eye[0] - aligned_left_eye[0],
            )
        )
    )

    print(f"Original eye angle: {original_angle:.4f} degrees")
    print(f"Aligned eye angle: {aligned_angle:.4f} degrees")

else:
    print(
        "WARNING: Could not verify exactly one face "
        "after alignment."
    )


# --------------------------------------------------
# 14. Final Verification
# --------------------------------------------------

print("\n" + "=" * 50)
print("RGBA FACE ALIGNMENT TEST SUMMARY")
print("=" * 50)

print(f"Input image: {INPUT_PATH.name}")
print(f"Output image: {OUTPUT_PATH.name}")

print(f"Original dimensions: {width}x{height}")
print(f"Aligned dimensions: {aligned_width}x{aligned_height}")

print(f"Original eye angle: {original_angle:.4f} degrees")
print(f"Rotation angle: {rotation_angle:.4f} degrees")

if aligned_angle is not None:
    print(f"Aligned eye angle: {aligned_angle:.4f} degrees")

print(f"Output channels: {saved_image.shape[2]}")

print(f"Alpha minimum: {alpha_min}")
print(f"Alpha maximum: {alpha_max}")

print(f"Transparent pixels: {transparent_pixels}")
print(f"Total pixels: {total_pixels}")

print("=" * 50)


# --------------------------------------------------
# 15. Test Results
# --------------------------------------------------

print("\nTEST RESULTS:")

if alpha_min == 0 and transparent_pixels > 0:
    print("[PASSED] Transparency preserved.")
else:
    print("[FAILED] Transparency verification failed.")

if aligned_angle is not None:
    if abs(aligned_angle) <= 2.0:
        print("[PASSED] Eyes are approximately horizontal.")
    else:
        print("[WARNING] Eyes are still tilted.")
else:
    print("[WARNING] Post-alignment eye angle not verified.")

print("\nRGBA FACE ALIGNMENT TEST COMPLETED.")
