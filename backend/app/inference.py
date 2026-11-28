"""TensorFlow Lite image classification for KrishiMitra AI."""

from __future__ import annotations

import json
import logging
import threading
from dataclasses import dataclass
from io import BytesIO
from pathlib import Path
from typing import Any, Literal

import numpy as np
from PIL import Image, UnidentifiedImageError

logger = logging.getLogger(__name__)

MODEL_DIR = Path(__file__).parent / "models"
MODEL_PATH = MODEL_DIR / "krishimitra_model.tflite"
CLASS_NAMES_PATH = MODEL_DIR / "class_names.json"
IMAGE_SIZE = (224, 224)
CONFIDENCE_THRESHOLD = 0.70


class ImageValidationError(ValueError):
    """Raised when an uploaded file cannot be used as an image."""


class ModelUnavailableError(RuntimeError):
    """Raised when the model assets or TFLite interpreter are unavailable."""


class InferenceError(RuntimeError):
    """Raised when the model cannot produce a valid prediction."""


@dataclass(frozen=True)
class ClassInfo:
    label: str
    crop: str | None
    disease: str


@dataclass(frozen=True)
class RankedPrediction:
    label: str
    crop: str | None
    disease: str
    confidence: float


@dataclass(frozen=True)
class PredictionResult:
    predicted_disease: str | None
    crop: str | None
    confidence: float
    top_3_predictions: list[RankedPrediction]
    status: Literal["confident", "uncertain"]


def _interpreter_class() -> Any:
    import_errors: list[ImportError | OSError] = []
    try:
        from ai_edge_litert.interpreter import Interpreter

        return Interpreter
    except (ImportError, OSError) as exc:
        import_errors.append(exc)
        try:
            from tflite_runtime.interpreter import Interpreter

            return Interpreter
        except (ImportError, OSError) as exc:
            import_errors.append(exc)
            try:
                from tensorflow.lite import Interpreter

                return Interpreter
            except (ImportError, OSError) as exc:
                import_errors.append(exc)
    reason = "; ".join(str(error) for error in import_errors)
    raise ModelUnavailableError(
        f"Unable to load a TensorFlow Lite interpreter: {reason}"
    ) from import_errors[0]


def _class_info(item: Any, index: int) -> ClassInfo:
    explicit_disease: str | None = None
    if isinstance(item, str) and item.strip():
        label = item.strip()
        crop = None
        disease = label
    elif isinstance(item, dict):
        label_value = next(
            (
                item[key]
                for key in ("class_name", "label", "name", "class")
                if isinstance(item.get(key), str) and item[key].strip()
            ),
            None,
        )
        if label_value is None:
            raise ModelUnavailableError(
                f"Class entry {index} must be a non-empty label string."
            )
        label = label_value.strip()
        crop_value = item.get("crop")
        disease_value = item.get("disease")
        explicit_disease = (
            disease_value.strip()
            if isinstance(disease_value, str) and disease_value.strip()
            else None
        )
        crop = (
            crop_value.strip()
            if isinstance(crop_value, str) and crop_value.strip()
            else None
        )
        disease = explicit_disease or label
    else:
        raise ModelUnavailableError(
            f"Class entry {index} must be a label string or an object with a label."
        )

    for separator in ("___", "::"):
        if separator in label:
            crop_part, disease_part = label.split(separator, 1)
            if crop is None:
                crop = crop_part.strip() or None
            if not isinstance(item, dict) or not explicit_disease:
                disease = disease_part.strip() or label
            break

    return ClassInfo(label=label, crop=crop, disease=disease)


def _load_class_names(path: Path) -> list[ClassInfo]:
    try:
        raw_data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ModelUnavailableError(
            f"Unable to read valid class names from {path.name}."
        ) from exc

    if isinstance(raw_data, dict):
        for key in ("class_names", "classes", "labels"):
            if key in raw_data:
                raw_data = raw_data[key]
                break

    if isinstance(raw_data, dict):
        try:
            indexed_items = sorted(
                ((int(key), value) for key, value in raw_data.items()),
                key=lambda pair: pair[0],
            )
        except (TypeError, ValueError) as exc:
            raise ModelUnavailableError(
                "class_names.json must contain a list or an integer-indexed mapping."
            ) from exc
        if [index for index, _ in indexed_items] != list(range(len(indexed_items))):
            raise ModelUnavailableError(
                "Class-name mapping indices must start at 0 and be contiguous."
            )
        raw_data = [value for _, value in indexed_items]

    if not isinstance(raw_data, list) or not raw_data:
        raise ModelUnavailableError(
            "class_names.json must contain a non-empty list of class labels."
        )
    return [_class_info(item, index) for index, item in enumerate(raw_data)]


def preprocess_image(image_bytes: bytes, input_detail: dict[str, Any]) -> np.ndarray:
    """Decode, convert to RGB, resize to 224x224, and match the model input dtype."""
    try:
        with Image.open(BytesIO(image_bytes)) as image:
            width, height = image.size
            if width <= 0 or height <= 0 or width * height > 20_000_000:
                raise ImageValidationError("Image dimensions are too large.")
            image = image.convert("RGB").resize(IMAGE_SIZE, Image.Resampling.BILINEAR)
            pixels = np.asarray(image, dtype=np.float32)
    except ImageValidationError:
        raise
    except (
        Image.DecompressionBombError,
        UnidentifiedImageError,
        OSError,
        ValueError,
    ) as exc:
        raise ImageValidationError("Upload must be a valid, readable image.") from exc

    tensor = np.expand_dims(pixels, axis=0)
    input_dtype = np.dtype(input_detail["dtype"])
    if np.issubdtype(input_dtype, np.floating):
        pass
    elif np.issubdtype(input_dtype, np.integer):
        quantization = input_detail.get("quantization_parameters", {})
        scales = np.asarray(quantization.get("scales", []), dtype=np.float32)
        zero_points = np.asarray(quantization.get("zero_points", []), dtype=np.float32)
        if scales.size == 1 and scales[0] > 0 and zero_points.size == 1:
            tensor = tensor / scales[0] + zero_points[0]
        elif input_dtype == np.dtype(np.uint8):
            pass
        else:
            raise ModelUnavailableError(
                "The model input uses an unsupported integer quantization format."
            )
        limits = np.iinfo(input_dtype)
        tensor = np.clip(np.rint(tensor), limits.min, limits.max)
    else:
        raise ModelUnavailableError(
            f"Unsupported model input dtype: {input_dtype.name}."
        )
    return tensor.astype(input_dtype)


def _probabilities(output: np.ndarray, output_detail: dict[str, Any]) -> np.ndarray:
    scores = np.asarray(output, dtype=np.float32).reshape(-1)
    if scores.size == 0 or not np.all(np.isfinite(scores)):
        raise InferenceError("The model produced non-finite prediction scores.")

    if np.issubdtype(np.dtype(output_detail["dtype"]), np.integer):
        quantization = output_detail.get("quantization_parameters", {})
        scales = np.asarray(quantization.get("scales", []), dtype=np.float32)
        zero_points = np.asarray(quantization.get("zero_points", []), dtype=np.float32)
        if scales.size == 1 and scales[0] > 0 and zero_points.size == 1:
            scores = (scores - zero_points[0]) * scales[0]
        elif (
            scales.size == scores.size
            and scales.size > 0
            and zero_points.size == scores.size
        ):
            scores = (scores - zero_points) * scales

    if np.all((scores >= 0.0) & (scores <= 1.0)):
        total = float(scores.sum())
        if total <= 0:
            raise InferenceError("The model produced no positive prediction scores.")
        return scores / total

    shifted = scores - np.max(scores)
    exponentials = np.exp(shifted)
    total = float(exponentials.sum())
    if not np.isfinite(total) or total <= 0:
        raise InferenceError("The model produced invalid prediction scores.")
    return exponentials / total


class TFLitePredictor:
    """Owns a TFLite interpreter and serializes access to its mutable tensors."""

    def __init__(
        self,
        model_path: Path = MODEL_PATH,
        class_names_path: Path = CLASS_NAMES_PATH,
    ) -> None:
        if not model_path.is_file() or not class_names_path.is_file():
            raise ModelUnavailableError(
                "Model assets are missing. Add krishimitra_model.tflite and "
                "class_names.json to backend/app/models/."
            )
        self.classes = _load_class_names(class_names_path)
        if len(self.classes) < 3:
            raise ModelUnavailableError(
                "The classifier must provide at least three classes for top-3 results."
            )
        interpreter_class = _interpreter_class()
        try:
            self.interpreter = interpreter_class(model_path=str(model_path))
            self.interpreter.allocate_tensors()
        except (OSError, RuntimeError, ValueError) as exc:
            logger.exception("Failed to initialize the TensorFlow Lite interpreter.")
            raise ModelUnavailableError(
                "Unable to initialize the TensorFlow Lite model."
            ) from exc

        input_details = self.interpreter.get_input_details()
        output_details = self.interpreter.get_output_details()
        if len(input_details) != 1 or len(output_details) != 1:
            raise ModelUnavailableError(
                "The classifier must have exactly one input and one output tensor."
            )
        self.input_detail = input_details[0]
        self.output_detail = output_details[0]

        target_shape = np.asarray([1, IMAGE_SIZE[1], IMAGE_SIZE[0], 3], dtype=np.int32)
        signature = np.asarray(
            self.input_detail.get("shape_signature", self.input_detail["shape"])
        )
        if signature.size != 4 or signature[-1] not in (-1, 3):
            raise ModelUnavailableError(
                "The model input must have shape [1, height, width, 3]."
            )
        if tuple(self.input_detail["shape"]) != tuple(target_shape):
            if np.all((signature == -1) | (signature == target_shape)):
                self.interpreter.resize_tensor_input(
                    int(self.input_detail["index"]), target_shape.tolist()
                )
                self.interpreter.allocate_tensors()
                self.input_detail = self.interpreter.get_input_details()[0]
                self.output_detail = self.interpreter.get_output_details()[0]
            else:
                raise ModelUnavailableError(
                    "The model input shape is incompatible with 224x224 RGB images."
                )

        output_shape = np.asarray(self.output_detail["shape"])
        if output_shape.size == 0 or int(output_shape[-1]) != len(self.classes):
            raise ModelUnavailableError(
                "The model output class count does not match class_names.json."
            )
        self._lock = threading.Lock()

    def predict(self, image_bytes: bytes) -> PredictionResult:
        tensor = preprocess_image(image_bytes, self.input_detail)
        try:
            with self._lock:
                self.interpreter.set_tensor(int(self.input_detail["index"]), tensor)
                self.interpreter.invoke()
                output = self.interpreter.get_tensor(int(self.output_detail["index"]))
        except (RuntimeError, ValueError) as exc:
            logger.exception("TensorFlow Lite inference failed.")
            raise InferenceError("The model could not process this image.") from exc

        probabilities = _probabilities(output, self.output_detail)
        if probabilities.size != len(self.classes):
            raise InferenceError("The model returned an unexpected number of scores.")

        top_indices = np.argsort(probabilities)[::-1][:3]
        ranked = [
            RankedPrediction(
                label=self.classes[int(index)].label,
                crop=self.classes[int(index)].crop,
                disease=self.classes[int(index)].disease,
                confidence=round(float(probabilities[index]) * 100.0, 2),
            )
            for index in top_indices
        ]
        top_prediction = ranked[0]
        is_confident = probabilities[int(top_indices[0])] >= CONFIDENCE_THRESHOLD
        return PredictionResult(
            predicted_disease=top_prediction.disease if is_confident else None,
            crop=top_prediction.crop if is_confident else None,
            confidence=top_prediction.confidence,
            top_3_predictions=ranked,
            status="confident" if is_confident else "uncertain",
        )
