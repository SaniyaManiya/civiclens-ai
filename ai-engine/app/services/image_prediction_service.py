
import torch
from PIL import Image
from transformers import CLIPModel, CLIPProcessor
from pathlib import Path


MODEL_NAME = "openai/clip-vit-base-patch32"

# Civic issue categories and their descriptions
CATEGORIES = [
    "a photograph of a pothole or damaged road",
    "a photograph of garbage or waste dumped on a street",
    "a photograph of a broken or damaged streetlight",
    "a photograph of water leakage or a burst water pipe",
]

CATEGORY_NAMES = [
    "POTHOLE",
    "GARBAGE",
    "STREETLIGHT",
    "WATER_LEAKAGE",
]

# Use CPU initially
DEVICE = "cpu"

# Load the pretrained CLIP model
print("Loading CivicLens AI image recognition model...")

processor = CLIPProcessor.from_pretrained(MODEL_NAME)

model = CLIPModel.from_pretrained(MODEL_NAME)
model.to(DEVICE)
model.eval()

print("CivicLens AI image model loaded successfully!")


def predict_image_category(image: Image.Image):

    if image is None:
        raise ValueError("Image cannot be empty")

    # Convert image to RGB
    image = image.convert("RGB")

    # Prepare image and text descriptions
    inputs = processor(
        text=CATEGORIES,
        images=image,
        return_tensors="pt",
        padding=True
    )

    inputs = {
        key: value.to(DEVICE)
        for key, value in inputs.items()
    }

    # Run image classification
    with torch.no_grad():
        outputs = model(**inputs)

        probabilities = outputs.logits_per_image.softmax(dim=1)[0]

    best_index = int(torch.argmax(probabilities))

    confidence = float(probabilities[best_index])

    return {
        "predicted_category": CATEGORY_NAMES[best_index],
        "confidence": round(confidence, 4),
        "all_predictions": {
            CATEGORY_NAMES[index]: round(float(probabilities[index]), 4)
            for index in range(len(CATEGORY_NAMES))
        }
    }
