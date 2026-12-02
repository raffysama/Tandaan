
import cv2

MODEL_PATH = "models/face_detection_yunet_2023mar.onnx"
IMAGE_PATH = "multiple-faces.jpg"
OUTPUT_PATH = "test-face-detection.jpg"

# Load sample image
image = cv2.imread(IMAGE_PATH)

if image is None:
    raise FileNotFoundError(f"Could not load image: {IMAGE_PATH}")

height, width = image.shape[:2]

# Initialize YuNet detector
detector = cv2.FaceDetectorYN_create(
    MODEL_PATH,
    "",
    (width, height),
    0.9,
    0.3,
    5000,
)

# Run face detection
_, faces = detector.detect(image)

if faces is None or len(faces) == 0:
    print("No face detected.")

else:
    print(f"Detected faces: {len(faces)}")

    landmark_names = [
        "Left Eye",
        "Right Eye",
        "Nose",
        "Left Mouth",
        "Right Mouth",
    ]

    for index, face in enumerate(faces, start=1):
        bounding_box = face[:4]
        landmarks = face[4:14].reshape(5, 2)
        confidence = face[14]

        print(f"\nFace {index}")
        print("Bounding box:", bounding_box)
        print("Facial landmarks:", landmarks)
        print("Confidence:", confidence)

        # Draw face bounding box
        x, y, w, h = map(int, bounding_box)

        cv2.rectangle(
            image,
            (x, y),
            (x + w, y + h),
            (0, 255, 0),
            2,
        )

        # Draw facial landmarks
        for name, (lx, ly) in zip(landmark_names, landmarks):
            point = (int(lx), int(ly))

            cv2.circle(
                image,
                point,
                4,
                (0, 0, 255),
                -1,
            )

            cv2.putText(
                image,
                name,
                (point[0] + 5, point[1] - 5),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.4,
                (255, 0, 0),
                1,
            )

    # Save visualization
    if not cv2.imwrite(OUTPUT_PATH, image):
        raise RuntimeError("Failed to save visualization.")

    print(f"\nVisualization saved: {OUTPUT_PATH}")
