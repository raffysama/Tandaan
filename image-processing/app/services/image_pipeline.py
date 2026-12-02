
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np

from app.services.face_detection import FaceDetector
from app.services.face_validation import validate_single_face
from app.services.background_removal import remove_background
from app.services.face_alignment import align_face
from app.services.image_rendering import render_image


MODEL_PATH = (
    Path(__file__).resolve().parents[2]
    / "models"
    / "face_detection_yunet_2023mar.onnx"
)


@lru_cache(maxsize=1)
def get_face_detector() -> FaceDetector:
    """
    Return a reusable YuNet face detector.

    The detector is initialized only once and reused
    across subsequent pipeline requests.
    """
    if not MODEL_PATH.is_file():
        raise FileNotFoundError(
            f"YuNet model not found: {MODEL_PATH}"
        )

    return FaceDetector(str(MODEL_PATH))


def process_image(
    image_data: bytes,
    zoom_factor: float,
    target_width: int,
    target_height: int,
    background_color: str = "white",
) -> np.ndarray:
    """
    Process an uploaded customer photo.

    Processing sequence:
    1. Decode original image.
    2. Detect and validate exactly one face.
    3. Remove original background.
    4. Verify foreground dimensions.
    5. Align transparent foreground.
    6. Apply user-controlled zoom.
    7. Render using the selected background color.

    Returns:
        np.ndarray: Processed BGR image with exact target dimensions.
    """

    # 1. Validate and decode original image
    if not isinstance(image_data, bytes) or not image_data:
        raise ValueError("Invalid or empty image data.")

    encoded_image = np.frombuffer(
        image_data,
        dtype=np.uint8,
    )

    original_image = cv2.imdecode(
        encoded_image,
        cv2.IMREAD_COLOR,
    )

    if original_image is None:
        raise ValueError("Unable to decode uploaded image.")

    original_height, original_width = original_image.shape[:2]

    # 2. Detect and validate exactly one face
    detector = get_face_detector()

    faces = detector.detect(original_image)

    face = validate_single_face(faces)

    # 3. Remove original background
    foreground_data = remove_background(image_data)

    # 4. Decode background-removed image with alpha channel
    foreground_encoded = np.frombuffer(
        foreground_data,
        dtype=np.uint8,
    )

    foreground_image = cv2.imdecode(
        foreground_encoded,
        cv2.IMREAD_UNCHANGED,
    )

    if foreground_image is None:
        raise ValueError(
            "Unable to decode background-removed image."
        )

    if foreground_image.ndim != 3 or foreground_image.shape[2] != 4:
        raise ValueError(
            "Background removal must return a valid RGBA image."
        )

    foreground_height, foreground_width = foreground_image.shape[:2]

    # 5. Verify that original YuNet landmarks are still valid
    if (
        foreground_width != original_width
        or foreground_height != original_height
    ):
        raise ValueError(
            "Background-removed image dimensions do not match "
            "the original image dimensions. Face landmarks "
            "cannot be safely reused."
        )

    # 6. Align transparent foreground using original face landmarks
    aligned_image, _ = align_face(
        foreground_image,
        face,
    )

    # 7. Apply user-controlled zoom and render final dimensions
    processed_image = render_image(
        image=aligned_image,
        target_width=target_width,
        target_height=target_height,
        zoom_factor=zoom_factor,
        background_color=background_color,
    )

    return processed_image
