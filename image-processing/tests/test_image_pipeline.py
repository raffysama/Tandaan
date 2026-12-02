
import cv2
import numpy as np
import pytest

from unittest.mock import patch

from app.services.image_pipeline import process_image


@pytest.fixture
def original_image():
    return np.full((500, 500, 3), 255, dtype=np.uint8)


@pytest.fixture
def image_bytes(original_image):
    success, encoded = cv2.imencode(".jpg", original_image)
    assert success
    return encoded.tobytes()


@pytest.fixture
def fake_face():
    return [100, 100, 200, 200, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]


@pytest.fixture
def transparent_image():
    return np.zeros((500, 500, 4), dtype=np.uint8)


@pytest.fixture
def mock_pipeline(transparent_image):
    with (
        patch("app.services.image_pipeline.get_face_detector") as detector_factory,
        patch("app.services.image_pipeline.remove_background") as remove_bg,
        patch("app.services.image_pipeline.align_face") as align,
        patch("app.services.image_pipeline.render_image") as render,
    ):
        detector = detector_factory.return_value
        detector.detect.return_value = ["fake_face"]

        success, encoded = cv2.imencode(".png", transparent_image)
        assert success

        remove_bg.return_value = encoded.tobytes()
        align.return_value = (transparent_image, 0.0)
        render.return_value = np.zeros((600, 400, 3), dtype=np.uint8)

        yield {
            "detector": detector,
            "remove_bg": remove_bg,
            "align": align,
            "render": render,
            "transparent_image": transparent_image,
        }


def test_process_image_success(image_bytes, mock_pipeline):
    result = process_image(
        image_data=image_bytes,
        zoom_factor=1.0,
        target_width=400,
        target_height=600,
        background_color="white",
    )

    assert result.shape == (600, 400, 3)

    mock_pipeline["detector"].detect.assert_called_once()
    mock_pipeline["remove_bg"].assert_called_once()
    mock_pipeline["align"].assert_called_once()
    mock_pipeline["render"].assert_called_once()


def test_process_image_no_face(image_bytes, mock_pipeline):
    mock_pipeline["detector"].detect.return_value = []

    with patch(
        "app.services.image_pipeline.validate_single_face",
        side_effect=ValueError("No face detected."),
    ):
        with pytest.raises(ValueError, match="No face detected"):
            process_image(
                image_bytes,
                1.0,
                400,
                600,
            )

    mock_pipeline["remove_bg"].assert_not_called()


def test_process_image_multiple_faces(image_bytes, mock_pipeline):
    mock_pipeline["detector"].detect.return_value = [
        "face1",
        "face2",
    ]

    with patch(
        "app.services.image_pipeline.validate_single_face",
        side_effect=ValueError("Multiple faces detected."),
    ):
        with pytest.raises(ValueError, match="Multiple faces"):
            process_image(
                image_bytes,
                1.0,
                400,
                600,
            )

    mock_pipeline["remove_bg"].assert_not_called()


def test_process_image_background_removal_failure(
    image_bytes,
    mock_pipeline,
):
    mock_pipeline["remove_bg"].return_value = b"invalid png data"

    with pytest.raises(ValueError, match="Unable to decode background-removed"):
        process_image(
            image_bytes,
            1.0,
            400,
            600,
        )


def test_process_image_invalid_rgba_format(
    image_bytes,
    mock_pipeline,
):
    invalid_image = np.zeros((500, 500, 3), dtype=np.uint8)

    success, encoded = cv2.imencode(".png", invalid_image)
    assert success

    mock_pipeline["remove_bg"].return_value = encoded.tobytes()

    with pytest.raises(ValueError, match="valid RGBA"):
        process_image(
            image_bytes,
            1.0,
            400,
            600,
        )


def test_process_image_dimension_mismatch(
    image_bytes,
    mock_pipeline,
):
    different_dimensions = np.zeros((400, 400, 4), dtype=np.uint8)

    success, encoded = cv2.imencode(".png", different_dimensions)
    assert success

    mock_pipeline["remove_bg"].return_value = encoded.tobytes()

    with pytest.raises(ValueError, match="dimensions do not match"):
        process_image(
            image_bytes,
            1.0,
            400,
            600,
        )

    mock_pipeline["align"].assert_not_called()



def test_process_image_alignment(
    image_bytes,
    mock_pipeline,
):
    process_image(
        image_bytes,
        1.0,
        400,
        600,
    )

    mock_pipeline["align"].assert_called_once()

    actual_image, actual_face = (
        mock_pipeline["align"].call_args.args
    )

    np.testing.assert_array_equal(
        actual_image,
        mock_pipeline["transparent_image"],
    )

    assert actual_face == "fake_face"



@pytest.mark.parametrize("zoom_factor", [0.50, 1.00, 1.50])
def test_process_image_zoom(
    image_bytes,
    mock_pipeline,
    zoom_factor,
):
    process_image(
        image_bytes,
        zoom_factor,
        400,
        600,
    )

    assert mock_pipeline["render"].call_args.kwargs["zoom_factor"] == zoom_factor


@pytest.mark.parametrize(
    "background_color",
    ["white", "blue", "red", "light_blue", "gray"],
)
def test_process_image_background_color(
    image_bytes,
    mock_pipeline,
    background_color,
):
    process_image(
        image_bytes,
        1.0,
        400,
        600,
        background_color,
    )

    assert (
        mock_pipeline["render"].call_args.kwargs["background_color"]
        == background_color
    )


def test_process_image_exact_output_dimensions(
    image_bytes,
    mock_pipeline,
):
    mock_pipeline["render"].return_value = np.zeros(
        (600, 400, 3),
        dtype=np.uint8,
    )

    result = process_image(
        image_bytes,
        1.0,
        400,
        600,
    )

    assert result.shape[:2] == (600, 400)
    assert result.shape[2] == 3


@pytest.mark.parametrize(
    "invalid_data",
    [b"", None, "invalid"],
)
def test_process_image_invalid_input(invalid_data):
    with pytest.raises(ValueError, match="Invalid or empty image data"):
        process_image(
            invalid_data,
            1.0,
            400,
            600,
        )
