
import cv2
import numpy as np


class FaceDetector:
    def __init__(self, model_path: str):
        self.model_path = model_path

        self.detector = cv2.FaceDetectorYN_create(
            model_path,
            "",
            (320, 320),
            0.9,
            0.3,
            5000,
        )

    def detect(self, image: np.ndarray) -> list:
        height, width = image.shape[:2]

        self.detector.setInputSize((width, height))

        _, faces = self.detector.detect(image)

        if faces is None:
            return []

        return faces.tolist()
