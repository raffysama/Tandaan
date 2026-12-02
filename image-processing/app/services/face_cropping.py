
import cv2
import numpy as np


def crop_face(
    image: np.ndarray,
    face: list,
    target_aspect_ratio: float,
    face_height_ratio: float = 0.45,
    top_margin_ratio: float = 0.08,
    zoom_factor: float = 1.0,
) -> np.ndarray:
    """
    Crop an aligned ID portrait with bounded zoom adjustment.

    Supports:
        - BGR images (3 channels)
        - BGRA images (4 channels)

    Zoom range:
        0.80 = Zoom out
        1.00 = Default framing
        1.20 = Zoom in

    Args:
        image: Aligned OpenCV image.
        face: Single YuNet face detection.
        target_aspect_ratio: Target width / height.
        face_height_ratio: Desired face height relative to crop height.
        top_margin_ratio: Space above detected face.
        zoom_factor: Bounded zoom adjustment.

    Returns:
        Cropped image with requested aspect ratio.
    """

    # Validate image
    if image is None or image.size == 0:
        raise ValueError("Invalid input image.")

    if image.ndim != 3 or image.shape[2] not in (3, 4):
        raise ValueError("Image must have 3 or 4 channels.")

    # Validate face detection
    if len(face) < 15:
        raise ValueError("Invalid YuNet face detection data.")

    face_data = np.asarray(face[:4], dtype=np.float64)

    if not np.isfinite(face_data).all():
        raise ValueError("Invalid face bounding box coordinates.")

    face_x, face_y, face_width, face_height = face_data

    if face_width <= 0 or face_height <= 0:
        raise ValueError("Invalid face bounding box dimensions.")

    # Validate crop settings
    if not np.isfinite(target_aspect_ratio) or target_aspect_ratio <= 0:
        raise ValueError("Invalid target aspect ratio.")

    if not 0 < face_height_ratio <= 1:
        raise ValueError("Invalid face height ratio.")

    if not 0 <= top_margin_ratio < 1:
        raise ValueError("Invalid top margin ratio.")

    if top_margin_ratio + face_height_ratio > 1:
        raise ValueError("Invalid combined crop ratios.")

    # Validate zoom limits
    if not np.isfinite(zoom_factor) or not 0.80 <= zoom_factor <= 1.20:
        raise ValueError("Zoom factor must be between 0.80 and 1.20.")

    # Calculate base crop dimensions
    base_crop_height = face_height / face_height_ratio

    # Apply zoom
    crop_height = int(round(base_crop_height / zoom_factor))
    crop_width = int(round(crop_height * target_aspect_ratio))

    if crop_width < 1 or crop_height < 1:
        raise ValueError("Calculated crop dimensions are invalid.")

    # Calculate crop position
    face_center_x = face_x + face_width / 2

    crop_x1 = int(round(face_center_x - crop_width / 2))
    crop_y1 = int(round(face_y - crop_height * top_margin_ratio))

    crop_x2 = crop_x1 + crop_width
    crop_y2 = crop_y1 + crop_height

    # Get image dimensions
    image_height, image_width = image.shape[:2]

    # Calculate required padding
    pad_left = max(0, -crop_x1)
    pad_top = max(0, -crop_y1)
    pad_right = max(0, crop_x2 - image_width)
    pad_bottom = max(0, crop_y2 - image_height)

    # Preserve transparency
    if image.shape[2] == 4:
        border_value = (0, 0, 0, 0)
    else:
        border_value = (255, 255, 255)

    # Apply padding
    if any((pad_top, pad_bottom, pad_left, pad_right)):
        image = cv2.copyMakeBorder(
            image,
            pad_top,
            pad_bottom,
            pad_left,
            pad_right,
            cv2.BORDER_CONSTANT,
            value=border_value,
        )

    # Adjust coordinates
    crop_x1 += pad_left
    crop_x2 += pad_left
    crop_y1 += pad_top
    crop_y2 += pad_top

    # Extract crop
    cropped_image = image[
        crop_y1:crop_y2,
        crop_x1:crop_x2,
    ]

    if cropped_image.size == 0:
        raise ValueError("Failed to generate face crop.")

    return cropped_image
