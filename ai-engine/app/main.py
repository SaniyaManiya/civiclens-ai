
from fastapi import FastAPI, HTTPException, UploadFile, File
from pydantic import BaseModel
from PIL import Image, UnidentifiedImageError
from io import BytesIO

from app.services.prediction_service import predict_issue_category
from app.services.image_prediction_service import predict_image_category

app = FastAPI(
    title="CivicLens AI",
    description="AI Engine for Civic Issue Detection and Classification",
    version="2.0.0"
)


class IssueRequest(BaseModel):
    description: str


@app.get("/")
def home():
    return {
        "project": "CivicLens AI",
        "status": "Running",
        "message": "CivicLens AI Engine is ready!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "UP",
        "service": "CivicLens AI Engine"
    }


# Existing text classification API
@app.post("/api/ai/classify")
def classify_issue(request: IssueRequest):

    try:
        result = predict_issue_category(request.description)

        return {
            "success": True,
            "input_description": request.description,
            "predicted_category": result["predicted_category"],
            "confidence": result["confidence"]
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


# New image classification API
@app.post("/api/ai/classify-image")
async def classify_issue_image(
    image: UploadFile = File(...)
):

    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if image.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are supported."
        )

    try:
        image_data = await image.read()

        if not image_data:
            raise HTTPException(
                status_code=400,
                detail="Uploaded image is empty."
            )

        if len(image_data) > 5 * 1024 * 1024:
            raise HTTPException(
                status_code=400,
                detail="Image size must be less than 5 MB."
            )

        pil_image = Image.open(BytesIO(image_data))
        pil_image.load()

        result = predict_image_category(pil_image)

        return {
            "success": True,
            "filename": image.filename,
            "predicted_category": result["predicted_category"],
            "confidence": result["confidence"],
            "all_predictions": result["all_predictions"],
            "message": "Image analyzed successfully."
        }

    except HTTPException:
        raise

    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image file."
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Image classification failed: {str(error)}"
        )

    finally:
        await image.close()
