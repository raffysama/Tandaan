
from pathlib import Path
from io import BytesIO

import cv2
import numpy as np
from PIL import Image

from app.services.background_removal import remove_background
from app.services.face_detection import FaceDetector
from app.services.face_validation import validate_single_face
from app.services.face_alignment import align_face
from app.services.face_cropping import crop_face


BASE_DIR = Path(__file__).resolve().parents[1]

MODEL_PATH = BASE_DIR / "models" / "face_detection_yunet_2023mar.onnx"

INPUT_PATH = BASE_DIR / "tests" / "dummy-photo.jpg"

OUTPUT_PATH = BASE_DIR / "tests" / "cropped-rgba-test.png"


def main():
    # 1. Load original photo
    if not INPUT_PATH.exists():
        raise FileNotFoundError(f"Image not found: {INPUT_PATH}")

    original_bytes = INPUT_PATH.read_bytes()

    print("Original photo loaded.")

    # 2. Remove background
    rgba_bytes = remove_background(original_bytes)

    print("Background removal: PASSED")

    # 3. Convert PNG bytes to OpenCV BGRA
    image = Image.open(BytesIO(rgba_bytes)).convert("RGBA")

    image = cv2.cvtColor(
        np.array(image),
        cv2.COLOR_RGBA2BGRA
    )

    print("RGBA image dimensions:", image.shape)

    # 4. Prepare image for face detection
    detection_image = cv2.cvtColor(
        image,
        cv2.COLOR_BGRA2BGR
    )

    detector = FaceDetector(str(MODEL_PATH))

    faces = detector.detect(detection_image)

    print("Detected faces:", len(faces))

    # 5. Validate exactly one face
    face = validate_single_face(faces)

    print("Face validation: PASSED")

    # 6. Align face
    aligned_image, rotation_angle = align_face(image, face)

    print("Face alignment: PASSED")
    print("Rotation angle:", rotation_angle)
    print("Aligned dimensions:", aligned_image.shape)

    # 7. Detect face again after alignment
    aligned_detection_image = cv2.cvtColor(
        aligned_image,
        cv2.COLOR_BGRA2BGR
    )

    aligned_faces = detector.detect(aligned_detection_image)

    print("Faces after alignment:", len(aligned_faces))

    aligned_face = validate_single_face(aligned_faces)

    # 8. Automatic cropping (2x2 aspect ratio)
    cropped_image = crop_face(
        image=aligned_image,
        face=aligned_face,
        target_aspect_ratio=1.0,
        face_height_ratio=0.45,
        top_margin_ratio=0.08,
        zoom_factor=1.0,
    )

    # 9. Save output
    if not cv2.imwrite(str(OUTPUT_PATH), cropped_image):
        raise RuntimeError("Failed to save cropped image.")

    # 10. Verify saved output
    output = cv2.imread(
        str(OUTPUT_PATH),
        cv2.IMREAD_UNCHANGED
    )

    if output is None:
        raise RuntimeError("Failed to reload cropped image.")

    height, width = output.shape[:2]

    alpha = output[:, :, 3]

    print("\n--- CROP VERIFICATION ---")
    print("Output path:", OUTPUT_PATH)
    print("Output dimensions:", width, "x", height)
    print("Output channels:", output.shape[2])
    print("Aspect ratio:", width / height)
    print("Alpha minimum:", alpha.min())
    print("Alpha maximum:", alpha.max())
    print("Transparent pixels:", (alpha == 0).sum())

    assert output.shape[2] == 4
    assert abs((width / height) - 1.0) < 0.01
    assert alpha.max() == 255

    print("\nRGBA crop test: PASSED")


if __name__ == "__main__":
    main()
