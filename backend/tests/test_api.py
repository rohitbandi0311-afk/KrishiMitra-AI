import io
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import numpy as np
from fastapi.testclient import TestClient
from PIL import Image

from backend.app import main
from backend.app.inference import (
    ModelUnavailableError,
    PredictionResult,
    RankedPrediction,
    preprocess_image,
)


def _png_image() -> bytes:
    image = Image.new("RGB", (12, 8), (30, 120, 45))
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()


def _result() -> PredictionResult:
    return PredictionResult(
        predicted_disease="Late blight",
        crop="Tomato",
        confidence=91.25,
        top_3_predictions=[
            RankedPrediction("Tomato___Late_blight", "Tomato", "Late blight", 91.25),
            RankedPrediction("Tomato___Early_blight", "Tomato", "Early blight", 7.5),
            RankedPrediction("Tomato___healthy", "Tomato", "healthy", 1.25),
        ],
        status="confident",
    )


class _StaticPredictor:
    def __init__(self, result: PredictionResult | None = None) -> None:
        self.received_bytes = 0
        self.result = result or _result()

    def predict(self, image_bytes: bytes) -> PredictionResult:
        self.received_bytes = len(image_bytes)
        return self.result


class _ImageValidatingPredictor(_StaticPredictor):
    def predict(self, image_bytes: bytes) -> PredictionResult:
        preprocess_image(
            image_bytes,
            {"dtype": np.float32, "quantization_parameters": {}},
        )
        return super().predict(image_bytes)


class ApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(main.app)

    def tearDown(self) -> None:
        self.client.close()

    def test_health_reports_ready_when_assets_and_predictor_are_available(self) -> None:
        with (
            patch.object(main, "MODEL_PATH", Path(__file__)),
            patch.object(main, "CLASS_NAMES_PATH", Path(__file__)),
            patch.object(main, "get_predictor", return_value=_StaticPredictor()),
        ):
            response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "status": "ok",
                "model_assets_available": True,
                "inference_ready": True,
            },
        )

    def test_health_reports_degraded_when_model_assets_are_missing(self) -> None:
        missing_path = Path(__file__).with_name("missing-model-for-test.tflite")
        with (
            patch.object(main, "MODEL_PATH", missing_path),
            patch.object(main, "CLASS_NAMES_PATH", missing_path),
        ):
            response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "status": "degraded",
                "model_assets_available": False,
                "inference_ready": False,
            },
        )

    def test_health_reports_degraded_when_predictor_cannot_load(self) -> None:
        with (
            patch.object(main, "MODEL_PATH", Path(__file__)),
            patch.object(main, "CLASS_NAMES_PATH", Path(__file__)),
            patch.object(
                main,
                "get_predictor",
                side_effect=ModelUnavailableError("test model failure"),
            ),
        ):
            response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "degraded")
        self.assertTrue(response.json()["model_assets_available"])
        self.assertFalse(response.json()["inference_ready"])

    def test_predict_preserves_existing_response_contract(self) -> None:
        predictor = _StaticPredictor()
        with patch.object(main, "get_predictor", return_value=predictor):
            response = self.client.post(
                "/predict",
                files={"file": ("leaf.png", _png_image(), "image/png")},
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "predicted_disease": "Late blight",
                "crop": "Tomato",
                "confidence": 91.25,
                "top_3_predictions": [
                    {
                        "label": "Tomato___Late_blight",
                        "crop": "Tomato",
                        "disease": "Late blight",
                        "confidence": 91.25,
                    },
                    {
                        "label": "Tomato___Early_blight",
                        "crop": "Tomato",
                        "disease": "Early blight",
                        "confidence": 7.5,
                    },
                    {
                        "label": "Tomato___healthy",
                        "crop": "Tomato",
                        "disease": "healthy",
                        "confidence": 1.25,
                    },
                ],
                "status": "confident",
            },
        )

    def test_predict_preserves_uncertain_response_fields(self) -> None:
        uncertain = PredictionResult(
            predicted_disease=None,
            crop=None,
            confidence=69.99,
            top_3_predictions=_result().top_3_predictions,
            status="uncertain",
        )
        with patch.object(
            main, "get_predictor", return_value=_StaticPredictor(uncertain)
        ):
            response = self.client.post(
                "/predict",
                files={"file": ("leaf.png", _png_image(), "image/png")},
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["predicted_disease"], None)
        self.assertEqual(response.json()["crop"], None)
        self.assertEqual(response.json()["confidence"], 69.99)
        self.assertEqual(response.json()["status"], "uncertain")
        self.assertEqual(len(response.json()["top_3_predictions"]), 3)

    def test_predict_requires_the_file_field(self) -> None:
        response = self.client.post("/predict")

        self.assertEqual(response.status_code, 422)

    def test_predict_rejects_non_image_content_type(self) -> None:
        response = self.client.post(
            "/predict",
            files={"file": ("notes.txt", b"not an image", "text/plain")},
        )

        self.assertEqual(response.status_code, 415)

    def test_predict_rejects_empty_image(self) -> None:
        response = self.client.post(
            "/predict",
            files={"file": ("empty.png", b"", "image/png")},
        )

        self.assertEqual(response.status_code, 400)

    def test_predict_rejects_corrupt_image_bytes(self) -> None:
        with patch.object(
            main, "get_predictor", return_value=_ImageValidatingPredictor()
        ):
            response = self.client.post(
                "/predict",
                files={"file": ("corrupt.png", b"not a png", "image/png")},
            )

        self.assertEqual(response.status_code, 400)
        self.assertIn("valid, readable image", response.json()["detail"])

    def test_predict_accepts_upload_at_exact_size_limit(self) -> None:
        predictor = _StaticPredictor()
        with patch.object(main, "get_predictor", return_value=predictor):
            response = self.client.post(
                "/predict",
                files={
                    "file": (
                        "limit.png",
                        b"x" * main.MAX_UPLOAD_BYTES,
                        "image/png",
                    )
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(predictor.received_bytes, main.MAX_UPLOAD_BYTES)

    def test_predict_rejects_upload_one_byte_over_size_limit(self) -> None:
        predictor = Mock(spec=_StaticPredictor)
        with patch.object(main, "get_predictor", return_value=predictor):
            response = self.client.post(
                "/predict",
                files={
                    "file": (
                        "too-large.png",
                        b"x" * (main.MAX_UPLOAD_BYTES + 1),
                        "image/png",
                    )
                },
            )

        self.assertEqual(response.status_code, 413)
        predictor.predict.assert_not_called()


if __name__ == "__main__":
    unittest.main()
