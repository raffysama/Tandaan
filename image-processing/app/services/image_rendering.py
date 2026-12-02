
from math import isfinite

import numpy as np
from PIL import Image


MIN_ZOOM = 0.50
MAX_ZOOM = 1.50

BACKGROUND_COLORS = {
    "white": (255, 255, 255),
    "blue": (0, 0, 255),
    "red": (255, 0, 0),
    "light_blue": (173, 216, 230),
    "gray": (128, 128, 128),
}


def _validate_dimensions(
    target_width: int,
    target_height: int,
) -> None:
    if (
        isinstance(target_width, bool)
        or not isinstance(target_width, int)
        or target_width <= 0
    ):
        raise ValueError("Target width must be a positive integer.")

    if (
        isinstance(target_height, bool)
        or not isinstance(target_height, int)
        or target_height <= 0
    ):
        raise ValueError("Target height must be a positive integer.")


def _validate_zoom(zoom_factor: float) -> None:
    if isinstance(zoom_factor, bool):
        raise ValueError("Zoom factor must be a number.")

    if not isinstance(zoom_factor, (int, float)):
        raise ValueError("Zoom factor must be a number.")

    if not isfinite(zoom_factor):
        raise ValueError("Zoom factor must be finite.")

    if not MIN_ZOOM <= zoom_factor <= MAX_ZOOM:
        raise ValueError(
            f"Zoom factor must be between {MIN_ZOOM} and {MAX_ZOOM}."
        )


def _get_background_color(
    background_color: str | tuple[int, int, int],
) -> tuple[int, int, int]:

    if isinstance(background_color, str):
        normalized_color = (
            background_color.strip()
            .lower()
            .replace(" ", "_")
            .replace("-", "_")
        )

        if normalized_color not in BACKGROUND_COLORS:
            raise ValueError(
                f"Unsupported background color: {background_color}"
            )

        return BACKGROUND_COLORS[normalized_color]

    if (
        isinstance(background_color, tuple)
        and len(background_color) == 3
        and all(
            isinstance(channel, int)
            and not isinstance(channel, bool)
            and 0 <= channel <= 255
            for channel in background_color
        )
    ):
        return background_color

    raise ValueError("Invalid background color.")


def render_image(
    image: np.ndarray,
    target_width: int,
    target_height: int,
    zoom_factor: float = 1.0,
    background_color: str | tuple[int, int, int] = "white",
) -> np.ndarray:
    """
    Render a centered image using user-controlled zoom.

    Args:
        image:
            OpenCV image in BGR or BGRA format.

        target_width:
            Output width in pixels.

        target_height:
            Output height in pixels.

        zoom_factor:
            Zoom range from 0.50 to 1.50.
            1.00 fits the entire image inside the target frame.

        background_color:
            Background color name or RGB tuple.

    Returns:
        OpenCV BGR image with exact target dimensions.
    """

    # Validate target dimensions.
    _validate_dimensions(target_width, target_height)

    # Validate zoom.
    _validate_zoom(zoom_factor)

    # Validate image.
    if not isinstance(image, np.ndarray):
        raise ValueError("Image must be a NumPy array.")

    if image.size == 0:
        raise ValueError("Image cannot be empty.")

    if image.ndim != 3 or image.shape[2] not in (3, 4):
        raise ValueError("Image must have 3 (BGR) or 4 (BGRA) channels.")

    if image.dtype != np.uint8:
        raise ValueError("Image must use uint8 pixel values.")

    # Resolve background color.
    bg_color = _get_background_color(background_color)

    # Convert OpenCV BGR/BGRA to Pillow RGB/RGBA.
    if image.shape[2] == 4:
        rgba_image = Image.fromarray(image[:, :, [2, 1, 0, 3]], "RGBA")
    else:
        rgba_image = Image.fromarray(image[:, :, ::-1], "RGB").convert("RGBA")

    image_width, image_height = rgba_image.size

    # Calculate fit scale while preserving aspect ratio.
    fit_scale = min(
        target_width / image_width,
        target_height / image_height,
    )

    # Apply user-controlled zoom.
    scale = fit_scale * zoom_factor

    resized_width = max(1, round(image_width * scale))
    resized_height = max(1, round(image_height * scale))

    resized_image = rgba_image.resize(
        (resized_width, resized_height),
        Image.Resampling.LANCZOS,
    )

    # Create an opaque rectangular background.
    canvas = Image.new(
        "RGBA",
        (target_width, target_height),
        (*bg_color, 255),
    )

    # Center the resized image.
    offset_x = (target_width - resized_width) // 2
    offset_y = (target_height - resized_height) // 2

    # Calculate the visible source region.
    source_left = max(0, -offset_x)
    source_top = max(0, -offset_y)

    source_right = min(
        resized_width,
        target_width - offset_x,
    )

    source_bottom = min(
        resized_height,
        target_height - offset_y,
    )

    # Calculate destination position.
    destination_x = max(0, offset_x)
    destination_y = max(0, offset_y)

    # Crop only when the resized image exceeds the target frame.
    visible_image = resized_image.crop(
        (
            source_left,
            source_top,
            source_right,
            source_bottom,
        )
    )

    # Composite transparent foreground onto solid background.
    canvas.alpha_composite(
        visible_image,
        dest=(destination_x, destination_y),
    )

    # Convert final RGBA output back to OpenCV BGR.
    output_rgb = np.asarray(canvas.convert("RGB"))

    output_bgr = output_rgb[:, :, ::-1].copy()

    return output_bgr
