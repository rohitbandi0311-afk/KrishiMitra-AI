"""Run real inference on the supplied sample; this is not an accuracy test."""

from pathlib import Path

from backend.app.inference import CLASS_NAMES_PATH, MODEL_PATH, TFLitePredictor

PROJECT_ROOT = Path(__file__).resolve().parents[2]
SAMPLE_IMAGE = PROJECT_ROOT / "data" / "sample_leaf.jpg"


def main() -> int:
    if not SAMPLE_IMAGE.is_file():
        raise FileNotFoundError(f"Smoke-test image not found: {SAMPLE_IMAGE}")
    if not MODEL_PATH.is_file() or not CLASS_NAMES_PATH.is_file():
        raise FileNotFoundError("The real model or its class labels are missing.")

    result = TFLitePredictor().predict(SAMPLE_IMAGE.read_bytes())
    print("REAL-MODEL SMOKE TEST ONLY - no ground truth; not an accuracy result")
    print(f"Image: {SAMPLE_IMAGE.name}")
    print("Actual class: not provided")
    print(f"Status: {result.status}")
    if result.predicted_disease is None:
        print("Predicted class: uncertain")
    elif result.crop:
        print(f"Predicted class: {result.crop} - {result.predicted_disease}")
    else:
        print(f"Predicted class: {result.predicted_disease}")
    print(f"Confidence: {result.confidence:.2f}%")
    print("Top 3:")
    for prediction in result.top_3_predictions:
        print(f"  {prediction.label}: {prediction.confidence:.2f}%")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
