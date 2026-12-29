
import joblib

from pathlib import Path


# Locate the trained model
BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = BASE_DIR / "app" / "models" / "civic_issue_model.pkl"

# Load the trained model
model = joblib.load(MODEL_PATH)


def predict_issue_category(description: str):

    if not description or not description.strip():
        raise ValueError("Issue description cannot be empty")

    prediction = model.predict([description])[0]

    probabilities = model.predict_proba([description])[0]

    confidence = float(max(probabilities))

    return {
        "predicted_category": prediction,
        "confidence": round(confidence, 4)
    }
