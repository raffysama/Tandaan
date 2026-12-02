
class FaceValidationError(Exception):
    pass


def validate_single_face(faces: list) -> list:
    face_count = len(faces)

    if face_count == 0:
        raise FaceValidationError(
            "No face detected in the uploaded image."
        )

    if face_count > 1:
        raise FaceValidationError(
            "Multiple faces detected. Please upload an image containing only one person."
        )

    return faces[0]
