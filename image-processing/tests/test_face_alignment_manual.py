
import sys
from pathlib import Path

import cv2

# Resolve image-processing project root
PROJECT_ROOT = Path(__file__).resolve().parents[1]

# Explicitly register project root for imports
sys.path.insert(0, str(PROJECT_ROOT))

from app.services.face_detection import FaceDetector
from app.services.face_validation import (
    FaceValidationError,
    validate_single_face,
)
from app.services.face_alignment import align_face


MODEL_PATH = (
    PROJECT_ROOT / "models" / "face_detection_yunet_2023mar.onnx"
)

INPUT_IMAGE = PROJECT_ROOT / "test-face_.jpg"
OUTPUT_IMAGE = PROJECT_ROOT / "tests" / "aligned-test.jpg"


def main():
    print("Starting face alignment test...")

    print(f"Project root: {PROJECT_ROOT}")

    if not MODEL_PATH.is_file():
        raise FileNotFoundError(f"YuNet model not found: {MODEL_PATH}")

    if not INPUT_IMAGE.is_file():
        raise FileNotFoundError(f"Input image not found: {INPUT_IMAGE}")

    image = cv2.imread(str(INPUT_IMAGE))

    if image is None:
        raise ValueError("Failed to load input image.")

    print(
        f"Original image dimensions: "
        f"{image.shape[1]}x{image.shape[0]}"
    )

    detector = FaceDetector(str(MODEL_PATH))

    faces = detector.detect(image)

    print(f"Detected faces: {len(faces)}")

    try:
        face = validate_single_face(faces)
    except FaceValidationError as error:
        print(f"Face validation failed: {error}")
        return

    print("Single face validation successful.")

    aligned_image, angle = align_face(image, face)

    if aligned_image is None or aligned_image.size == 0:
        raise ValueError("Face alignment returned an empty image.")

    success = cv2.imwrite(str(OUTPUT_IMAGE), aligned_image)

    if not success:
        raise RuntimeError("Failed to save aligned image.")

    print("\nFace alignment completed successfully.")
    print(f"Original rotation angle: {angle:.4f} degrees")
    print(
        f"Aligned image dimensions: "
        f"{aligned_image.shape[1]}x{aligned_image.shape[0]}"
    )
    print(f"Output saved to: {OUTPUT_IMAGE}")


if __name__ == "__main__":
    main()
