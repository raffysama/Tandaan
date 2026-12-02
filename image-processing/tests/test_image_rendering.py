
import numpy as np
import pytest

from app.services.image_rendering import render_image


@pytest.fixture
def sample_bgr_image():
    return np.full((100, 100, 3), 255, dtype=np.uint8)


@pytest.fixture
def sample_bgra_image():
    image = np.zeros((100, 100, 4), dtype=np.uint8)
    image[:, :, :3] = (0, 0, 255)
    image[:, :, 3] = 255
    return image


# --------------------------------------------------
# Valid image rendering
# --------------------------------------------------


def test_renders_valid_bgr_image(sample_bgr_image):
    result = render_image(sample_bgr_image, 200, 200)

    assert isinstance(result, np.ndarray)
    assert result.shape == (200, 200, 3)
    assert result.dtype == np.uint8


def test_renders_valid_bgra_image(sample_bgra_image):
    result = render_image(
        sample_bgra_image,
        200,
        200,
        background_color="white",
    )

    assert result.shape == (200, 200, 3)
    assert result.dtype == np.uint8

    np.testing.assert_array_equal(
        result[100, 100],
        [0, 0, 255],
    )


# --------------------------------------------------
# Zoom levels and output dimensions
# --------------------------------------------------


@pytest.mark.parametrize(
    "zoom_factor",
    [0.50, 1.00, 1.50],
)
def test_renders_supported_zoom_levels(
    sample_bgr_image,
    zoom_factor,
):
    result = render_image(
        sample_bgr_image,
        600,
        600,
        zoom_factor=zoom_factor,
    )

    assert result.shape == (600, 600, 3)


@pytest.mark.parametrize(
    ("target_width", "target_height"),
    [
        (600, 600),
        (800, 600),
        (600, 800),
        (1200, 400),
        (400, 1200),
    ],
)
def test_preserves_exact_target_dimensions(
    sample_bgr_image,
    target_width,
    target_height,
):
    result = render_image(
        sample_bgr_image,
        target_width,
        target_height,
    )

    assert result.shape == (
        target_height,
        target_width,
        3,
    )


# --------------------------------------------------
# Actual zoom geometry
# --------------------------------------------------


def test_zoom_changes_actual_subject_dimensions():
    image = np.full((100, 100, 3), 255, dtype=np.uint8)

    image[40:60, 40:60] = (0, 0, 0)

    measured_widths = []

    for zoom_factor in [0.50, 1.00, 1.50]:
        result = render_image(
            image,
            100,
            100,
            zoom_factor=zoom_factor,
        )

        mask = np.all(result < 128, axis=2)

        rows, columns = np.where(mask)

        measured_width = columns.max() - columns.min() + 1
        measured_height = rows.max() - rows.min() + 1

        measured_widths.append(measured_width)

        assert measured_height == measured_width

    assert measured_widths == [10, 20, 30]


# --------------------------------------------------
# Center alignment
# --------------------------------------------------


def test_centers_image_inside_target_frame():
    image = np.full(
        (50, 100, 3),
        (255, 0, 0),
        dtype=np.uint8,
    )

    result = render_image(
        image,
        100,
        100,
        background_color="white",
    )

    np.testing.assert_array_equal(
        result[25:75, :, :],
        image,
    )

    np.testing.assert_array_equal(
        result[0, 50],
        [255, 255, 255],
    )

    np.testing.assert_array_equal(
        result[99, 50],
        [255, 255, 255],
    )


# --------------------------------------------------
# Background color accuracy
# --------------------------------------------------


@pytest.mark.parametrize(
    ("background_color", "expected_bgr"),
    [
        ("white", (255, 255, 255)),
        ("blue", (255, 0, 0)),
        ("red", (0, 0, 255)),
        ("light_blue", (230, 216, 173)),
        ("gray", (128, 128, 128)),
    ],
)
def test_background_colors_are_correct(
    background_color,
    expected_bgr,
):
    # Fully transparent BGRA image.
    image = np.zeros((10, 10, 4), dtype=np.uint8)

    result = render_image(
        image,
        20,
        20,
        background_color=background_color,
    )

    np.testing.assert_array_equal(
        result[0, 0],
        expected_bgr,
    )


def test_normalizes_background_color_name():
    image = np.zeros((10, 10, 4), dtype=np.uint8)

    result = render_image(
        image,
        20,
        20,
        background_color=" Light Blue ",
    )

    np.testing.assert_array_equal(
        result[0, 0],
        [230, 216, 173],
    )


def test_accepts_rgb_tuple_background_color():
    image = np.zeros((10, 10, 4), dtype=np.uint8)

    result = render_image(
        image,
        20,
        20,
        background_color=(255, 0, 0),
    )

    # RGB red becomes OpenCV BGR red.
    np.testing.assert_array_equal(
        result[0, 0],
        [0, 0, 255],
    )


# --------------------------------------------------
# Transparency compositing
# --------------------------------------------------


def test_transparent_image_reveals_background():
    image = np.zeros((10, 10, 4), dtype=np.uint8)

    result = render_image(
        image,
        10,
        10,
        background_color="blue",
    )

    np.testing.assert_array_equal(
        result,
        np.full(
            (10, 10, 3),
            (255, 0, 0),
            dtype=np.uint8,
        ),
    )


def test_semitransparent_pixels_are_composited():
    image = np.zeros((10, 10, 4), dtype=np.uint8)

    image[:, :, :3] = (0, 0, 255)
    image[:, :, 3] = 128

    result = render_image(
        image,
        10,
        10,
        background_color="blue",
    )

    expected_bgr = np.array([127, 0, 128])

    np.testing.assert_allclose(
        result[5, 5],
        expected_bgr,
        atol=2,
    )


# --------------------------------------------------
# Invalid zoom values
# --------------------------------------------------


@pytest.mark.parametrize(
    "zoom_factor",
    [
        0,
        0.49,
        1.51,
        2.0,
        -1.0,
        float("inf"),
        float("-inf"),
        float("nan"),
        True,
        "1.0",
        None,
    ],
)
def test_rejects_invalid_zoom_values(
    sample_bgr_image,
    zoom_factor,
):
    with pytest.raises(ValueError):
        render_image(
            sample_bgr_image,
            100,
            100,
            zoom_factor=zoom_factor,
        )


# --------------------------------------------------
# Invalid target dimensions
# --------------------------------------------------


@pytest.mark.parametrize(
    ("target_width", "target_height"),
    [
        (0, 100),
        (100, 0),
        (-1, 100),
        (100, -1),
        (1.5, 100),
        (100, 1.5),
        (True, 100),
        (100, False),
        ("100", 100),
        (100, "100"),
    ],
)
def test_rejects_invalid_dimensions(
    sample_bgr_image,
    target_width,
    target_height,
):
    with pytest.raises(ValueError):
        render_image(
            sample_bgr_image,
            target_width,
            target_height,
        )


# --------------------------------------------------
# Invalid image formats
# --------------------------------------------------


def test_rejects_non_numpy_image():
    with pytest.raises(ValueError, match="NumPy array"):
        render_image(
            [[255, 255, 255]],
            100,
            100,
        )


def test_rejects_empty_image():
    image = np.array([], dtype=np.uint8)

    with pytest.raises(ValueError, match="empty"):
        render_image(image, 100, 100)


def test_rejects_invalid_image_dimensions():
    image = np.zeros((100, 100), dtype=np.uint8)

    with pytest.raises(ValueError, match="3 \\(BGR\\) or 4"):
        render_image(image, 100, 100)


def test_rejects_invalid_channel_count():
    image = np.zeros((100, 100, 2), dtype=np.uint8)

    with pytest.raises(ValueError, match="3 \\(BGR\\) or 4"):
        render_image(image, 100, 100)


def test_rejects_invalid_pixel_dtype():
    image = np.zeros((100, 100, 3), dtype=np.float32)

    with pytest.raises(ValueError, match="uint8"):
        render_image(image, 100, 100)


# --------------------------------------------------
# Invalid background colors
# --------------------------------------------------


@pytest.mark.parametrize(
    "background_color",
    [
        "yellow",
        "purple",
        "",
        "unknown",
        (255, 0),
        (255, 0, 0, 255),
        (-1, 0, 0),
        (256, 0, 0),
        (255, 0, 0.5),
        (True, 0, 0),
        [255, 0, 0],
        None,
    ],
)
def test_rejects_invalid_background_colors(
    sample_bgr_image,
    background_color,
):
    with pytest.raises(ValueError):
        render_image(
            sample_bgr_image,
            100,
            100,
            background_color=background_color,
        )
