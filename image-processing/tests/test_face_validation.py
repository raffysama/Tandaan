
import pytest

from app.services.face_validation import (
    FaceValidationError,
    validate_single_face,
)


def test_rejects_no_faces():
    with pytest.raises(
        FaceValidationError,
        match="No face detected",
    ):
        validate_single_face([])


def test_accepts_exactly_one_face():
    faces = [[100, 100, 200, 200]]

    result = validate_single_face(faces)

    assert result == faces[0]


def test_rejects_multiple_faces():
    faces = [
        [100, 100, 200, 200],
        [300, 100, 200, 200],
    ]

    with pytest.raises(
        FaceValidationError,
        match="Multiple faces detected",
    ):
        validate_single_face(faces)
