from pathlib import Path
from PIL import Image

from app.services.background_removal import remove_background

input_path = Path("test-input.jpg")
output_path = Path("test-output.png")

image_data = input_path.read_bytes()

result = remove_background(image_data)

output_path.write_bytes(result)

with Image.open(output_path) as image:
    alpha = image.getchannel("A")

    print("Format:", image.format)
    print("Mode:", image.mode)
    print("Dimensions:", image.size)
    print("Alpha range:", alpha.getextrema())
    print("Output:", output_path)