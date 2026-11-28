import io
import threading
import unittest
from unittest.mock import patch

import numpy as np
from PIL import Image

from backend.app.inference import (
    ClassInfo,
    ImageValidationError,
    TFLitePredictor,
    preprocess_image,
)


class FakeInterpreter:
    def __init__(self, scores: list[float]) -> None:
        self.scores = np.asarray([scores], dtype=np.float32)

    def set_tensor(self, index: int, value: np.ndarray) -> None:
        if value.shape != (1, 224, 224, 3):
            raise AssertionError("Unexpected input tensor shape.")

    def invoke(self) -> None:
        pass

    def get_tensor(self, index: int) -> np.ndarray:
        return self.scores


def _png_image() -> bytes:
    image = Image.new("RGB", (12, 8), (255, 0, 0))
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()


def _predictor(scores: list[float]) -> TFLitePredictor:
    predictor = TFLitePredictor.__new__(TFLitePredictor)
    predictor.input_detail = {
        "dtype": np.float32,
        "index": 0,
        "shape": [1, 224, 224, 3],
    }
    predictor.output_detail = {"dtype": np.float32, "index": 0}
    predictor.classes = [
        ClassInfo("Apple___scab", "Apple", "scab"),
        ClassInfo("Apple___healthy", "Apple", "healthy"),
        ClassInfo("Apple___rust", "Apple", "rust"),
    ]
    predictor.interpreter = FakeInterpreter(scores)
    predictor._lock = threading.Lock()
    return predictor


class _HeaderImage:
    def __init__(self, size: tuple[int, int]) -> None:
        self.size = size

    def __enter__(self) -> _HeaderImage:
        return self

    def __exit__(self, exc_type: object, exc_value: object, traceback: object) -> None:
        return None

    def convert(self, mode: str) -> Image.Image:
        return Image.new("RGB", (1, 1), (10, 20, 30))


class InferenceTests(unittest.TestCase):
    def test_preprocessing_resizes_to_rgb_float_tensor_without_extra_scaling(self) -> None:
        tensor = preprocess_image(
            _png_image(),
            {"dtype": np.float32, "quantization_parameters": {}},
        )

        self.assertEqual(tensor.shape, (1, 224, 224, 3))
        self.assertEqual(tensor.dtype, np.float32)
        np.testing.assert_allclose(tensor[0, 0, 0], [255.0, 0.0, 0.0])

    def test_invalid_image_is_rejected(self) -> None:
        with self.assertRaises(ImageValidationError):
            preprocess_image(b"not an image", {"dtype": np.float32})

    def test_preprocessing_accepts_image_at_pixel_limit(self) -> None:
        with patch(
            "backend.app.inference.Image.open",
            return_value=_HeaderImage((5000, 4000)),
        ):
            tensor = preprocess_image(
                b"header-only fixture",
                {"dtype": np.float32, "quantization_parameters": {}},
            )

        self.assertEqual(tensor.shape, (1, 224, 224, 3))

    def test_preprocessing_rejects_image_over_pixel_limit(self) -> None:
        with patch(
            "backend.app.inference.Image.open",
            return_value=_HeaderImage((5000, 4001)),
        ):
            with self.assertRaises(ImageValidationError):
                preprocess_image(b"header-only fixture", {"dtype": np.float32})

    def test_confidence_threshold_marks_uncertain_below_70_percent(self) -> None:
        result = _predictor([0.6999, 0.2, 0.1001]).predict(_png_image())

        self.assertEqual(result.status, "uncertain")
        self.assertIsNone(result.predicted_disease)
        self.assertIsNone(result.crop)
        self.assertEqual(len(result.top_3_predictions), 3)

    def test_confidence_at_70_percent_is_confident(self) -> None:
        result = _predictor([0.70, 0.20, 0.10]).predict(_png_image())

        self.assertEqual(result.status, "confident")
        self.assertEqual(result.predicted_disease, "scab")
        self.assertEqual(result.crop, "Apple")
        self.assertEqual(result.confidence, 70.0)


if __name__ == "__main__":
    unittest.main()
