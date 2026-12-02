
import warnings
from io import BytesIO


import cv2
import numpy as np


from fastapi.responses import Response
from PIL import Image, UnidentifiedImageError
from starlette.middleware.body_limit import RequestBodyLimitMiddleware
from fastapi import FastAPI, HTTPException, Request
from starlette.datastructures import UploadFile

from app.services.background_removal import remove_background
from app.services.face_validation import (
    FaceValidationError,
    validate_single_face,
)
from app.services.image_pipeline import (
    get_face_detector,
    process_image,
)


app = FastAPI(
    title="Tandaan Studio Image Processing API",
    description="AI-powered image processing service for Tandaan Studio.",
    version="1.0.0",
)


# Upload configuration
MAX_REQUEST_SIZE = 11 * 1024 * 1024
MAX_FILE_SIZE = 10 * 1024 * 1024

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}

MAX_IMAGE_WIDTH = 6000
MAX_IMAGE_HEIGHT = 6000
MAX_IMAGE_PIXELS = 25_000_000

MAX_FILES = 1
MAX_FIELDS = 4
MAX_PART_SIZE = 1024

Image.MAX_IMAGE_PIXELS = MAX_IMAGE_PIXELS


# Initialize shared YuNet face detector
face_detector = get_face_detector()


# Request body protection
app.add_middleware(
    RequestBodyLimitMiddleware,
    max_body_size=MAX_REQUEST_SIZE,
)


async def read_and_validate_image(request: Request) -> dict:
    """
    Parse and validate an uploaded image.

    Returns:
        dict: Validated image data and metadata.
    """

    async with request.form(
        max_files=MAX_FILES,
        max_fields=MAX_FIELDS,
        max_part_size=MAX_PART_SIZE,
    ) as form:

        files = form.getlist("file")

        if len(files) != 1 or not isinstance(files[0], UploadFile):
            raise HTTPException(
                status_code=400,
                detail="Exactly one image file is required.",
            )

        file = files[0]

        if not file.filename:
            raise HTTPException(
                status_code=400,
                detail="Filename is required.",
            )

        try:
            image_data = await file.read(MAX_FILE_SIZE + 1)

            if len(image_data) > MAX_FILE_SIZE:
                raise HTTPException(
                    status_code=413,
                    detail="Image file exceeds the maximum allowed size of 10 MB.",
                )

            if not image_data:
                raise HTTPException(
                    status_code=400,
                    detail="Uploaded file is empty.",
                )

            with warnings.catch_warnings():
                warnings.simplefilter(
                    "error",
                    Image.DecompressionBombWarning,
                )

                with Image.open(BytesIO(image_data)) as image:
                    image.verify()

                with Image.open(BytesIO(image_data)) as image:
                    image_format = image.format

                    if image_format not in ALLOWED_FORMATS:
                        raise HTTPException(
                            status_code=415,
                            detail="Only JPG, PNG, and WEBP images are supported.",
                        )

                    width, height = image.size

                    if width > MAX_IMAGE_WIDTH or height > MAX_IMAGE_HEIGHT:
                        raise HTTPException(
                            status_code=400,
                            detail="Image dimensions exceed the maximum allowed size of 6000 x 6000 pixels.",
                        )

                    if width * height > MAX_IMAGE_PIXELS:
                        raise HTTPException(
                            status_code=400,
                            detail="Image exceeds the maximum allowed pixel count of 25 megapixels.",
                        )

                    image.load()

                    return {
                        "image_data": image_data,
                        "filename": file.filename,
                        "format": image_format,
                        "width": width,
                        "height": height,
                    }

        except HTTPException:
            raise

        except Image.DecompressionBombError:
            raise HTTPException(
                status_code=400,
                detail="Image exceeds the maximum allowed pixel count of 25 megapixels.",
            )

        except Image.DecompressionBombWarning:
            raise HTTPException(
                status_code=400,
                detail="Image exceeds the maximum allowed pixel count of 25 megapixels.",
            )

        except (UnidentifiedImageError, SyntaxError):
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is corrupted or is not a valid image.",
            )

        except OSError:
            raise HTTPException(
                status_code=400,
                detail="Unable to read the uploaded image.",
            )


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "image-processing",
    }


@app.post(
    "/images/validate",
    openapi_extra={
        "requestBody": {
            "required": True,
            "content": {
                "multipart/form-data": {
                    "schema": {
                        "type": "object",
                        "properties": {
                            "file": {
                                "type": "string",
                                "format": "binary",
                            }
                        },
                        "required": ["file"],
                    }
                }
            },
        }
    },
)
async def validate_image(request: Request):

    result = await read_and_validate_image(request)

    return {
        "status": "valid",
        "filename": result["filename"],
        "format": result["format"],
        "width": result["width"],
        "height": result["height"],
    }


@app.post(
    "/images/validate-face",
    openapi_extra={
        "requestBody": {
            "required": True,
            "content": {
                "multipart/form-data": {
                    "schema": {
                        "type": "object",
                        "properties": {
                            "file": {
                                "type": "string",
                                "format": "binary",
                            }
                        },
                        "required": ["file"],
                    }
                }
            },
        }
    },
)
async def validate_face(request: Request):

    result = await read_and_validate_image(request)

    image_array = np.frombuffer(
        result["image_data"],
        dtype=np.uint8,
    )

    image = cv2.imdecode(
        image_array,
        cv2.IMREAD_COLOR,
    )

    if image is None:
        raise HTTPException(
            status_code=400,
            detail="Unable to decode uploaded image.",
        )

    try:
        faces = face_detector.detect(image)

        validate_single_face(faces)

        return {
            "status": "valid",
            "message": "Face detected successfully.",
            "face_count": len(faces),
            "filename": result["filename"],
        }

    except FaceValidationError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        ) from error


@app.post(
    "/images/remove-background",
    openapi_extra={
        "requestBody": {
            "required": True,
            "content": {
                "multipart/form-data": {
                    "schema": {
                        "type": "object",
                        "properties": {
                            "file": {
                                "type": "string",
                                "format": "binary",
                            }
                        },
                        "required": ["file"],
                    }
                }
            },
        }
    },
)
async def remove_image_background(request: Request):

    result = await read_and_validate_image(request)

    try:
        processed_image = remove_background(
            result["image_data"]
        )

        return Response(
            content=processed_image,
            media_type="image/png",
            headers={
                "Content-Disposition": 'attachment; filename="processed.png"',
            },
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Background removal processing failed.",
        ) from error


@app.post(
    "/images/process",
    openapi_extra={
        "requestBody": {
            "required": True,
            "content": {
                "multipart/form-data": {
                    "schema": {
                        "type": "object",
                        "properties": {
                            "file": {
                                "type": "string",
                                "format": "binary",
                            },
                            "zoom_factor": {
                                "type": "number",
                                "default": 1.0,
                            },
                            "target_width": {
                                "type": "integer",
                            },
                            "target_height": {
                                "type": "integer",
                            },
                            "background_color": {
                                "type": "string",
                                "default": "white",
                            },
                        },
                        "required": [
                            "file",
                            "target_width",
                            "target_height",
                        ],
                    }
                }
            },
        }
    },
)
async def process_uploaded_image(request: Request):

    result = await read_and_validate_image(request)

    async with request.form(
        max_files=MAX_FILES,
        max_fields=MAX_FIELDS,
        max_part_size=MAX_PART_SIZE,
    ) as form:

        try:
            zoom_factor = float(form.get("zoom_factor", "1.0"))
            target_width = int(form.get("target_width"))
            target_height = int(form.get("target_height"))
            background_color = str(
                form.get("background_color", "white")
            ).lower()

        except (TypeError, ValueError):
            raise HTTPException(
                status_code=400,
                detail="Invalid processing parameters.",
            )

    try:
        processed_image = process_image(
            image_data=result["image_data"],
            zoom_factor=zoom_factor,
            target_width=target_width,
            target_height=target_height,
            background_color=background_color,
        )

        success, encoded_image = cv2.imencode(
            ".png",
            processed_image,
        )

        if not success:
            raise HTTPException(
                status_code=500,
                detail="Failed to encode processed image.",
            )

        return Response(
            content=encoded_image.tobytes(),
            media_type="image/png",
            headers={
                "Content-Disposition": 'attachment; filename="processed.png"',
            },
        )

    except FaceValidationError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        ) from error

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        ) from error

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=500,
            detail="Image processing model or required file is missing.",
        ) from error

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Image processing failed.",
        ) from error
