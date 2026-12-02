
from io import BytesIO

from PIL import Image
from rembg import new_session, remove


MODEL_NAME = "u2net"

session = new_session(MODEL_NAME)


def remove_background(image_data: bytes) -> bytes:
    result = remove(
        image_data,
        session=session,
        force_return_bytes=True,
    )

    with Image.open(BytesIO(result)) as image:
        output = BytesIO()
        image.convert("RGBA").save(output, format="PNG")

    return output.getvalue()
