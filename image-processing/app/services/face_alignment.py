
import cv2
import numpy as np


def align_face(
    image: np.ndarray,
    face: list,
) -> tuple[np.ndarray, float]:
    """
    Automatically correct face tilt using YuNet eye landmarks.

    Supports:
        - BGR images (3 channels)
        - BGRA images (4 channels)

    Transparent images retain transparency during rotation.

    Args:
        image: OpenCV image.
        face: Single YuNet face detection containing 15 values.

    Returns:
        tuple:
            - Aligned image.
            - Original measured eye-line angle in degrees.
    """

    if image is None or image.size == 0:
        raise ValueError("Invalid input image.")

    if image.ndim != 3 or image.shape[2] not in (3, 4):
        raise ValueError("Image must have 3 (BGR) or 4 (BGRA) channels.")

    if len(face) < 15:
        raise ValueError("Invalid YuNet face detection data.")

    # Extract eye coordinates
    left_eye = np.array(face[4:6], dtype=np.float64)
    right_eye = np.array(face[6:8], dtype=np.float64)

    if not np.isfinite(left_eye).all() or not np.isfinite(right_eye).all():
        raise ValueError("Invalid facial landmark coordinates.")

    # Calculate eye distance
    eye_distance = np.linalg.norm(right_eye - left_eye)

    if eye_distance < 1:
        raise ValueError("Eye landmarks are too close.")

    # Calculate original eye-line angle
    delta_x = right_eye[0] - left_eye[0]
    delta_y = right_eye[1] - left_eye[1]

    angle = float(np.degrees(np.arctan2(delta_y, delta_x)))

    # Calculate eye midpoint
    eye_center = (
        (left_eye[0] + right_eye[0]) / 2,
        (left_eye[1] + right_eye[1]) / 2,
    )

    # Create rotation matrix
    rotation_matrix = cv2.getRotationMatrix2D(
        eye_center,
        angle,
        1.0,
    )

    height, width = image.shape[:2]

    # Calculate expanded canvas
    cos = abs(rotation_matrix[0, 0])
    sin = abs(rotation_matrix[0, 1])

    new_width = int(height * sin + width * cos)
    new_height = int(height * cos + width * sin)

    # Adjust translation
    rotation_matrix[0, 2] += (new_width - width) / 2
    rotation_matrix[1, 2] += (new_height - height) / 2

    # Preserve transparency for BGRA images
    if image.shape[2] == 4:
        border_value = (0, 0, 0, 0)
    else:
        border_value = (255, 255, 255)

    aligned_image = cv2.warpAffine(
        image,
        rotation_matrix,
        (new_width, new_height),
        flags=cv2.INTER_CUBIC,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=border_value,
    )

    return aligned_image, angle
