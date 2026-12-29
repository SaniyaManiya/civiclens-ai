
import pandas as pd
import joblib

from pathlib import Path
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report


# Project paths
BASE_DIR = Path(__file__).resolve().parents[2]
DATASET_PATH = BASE_DIR / "datasets" / "civic_issues.csv"
MODEL_PATH = BASE_DIR / "app" / "models" / "civic_issue_model.pkl"


def train_model():

    # Load training dataset
    data = pd.read_csv(DATASET_PATH)

    X = data["description"]
    y = data["category"]

    # Split data into training and testing sets
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.25,
        random_state=42,
        stratify=y
    )

    # Create machine learning pipeline
    model = Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2))),
        ("classifier", LogisticRegression(max_iter=1000))
    ])

    # Train model
    model.fit(X_train, y_train)

    # Evaluate model
    predictions = model.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)

    print("\nModel training completed!")
    print(f"Accuracy: {accuracy:.2%}")

    print("\nClassification Report:")
    print(classification_report(y_test, predictions, zero_division=0))

    # Train final model using the complete dataset
    model.fit(X, y)

    # Save trained model
    joblib.dump(model, MODEL_PATH)

    print(f"\nModel saved successfully at: {MODEL_PATH}")


if __name__ == "__main__":
    train_model()
