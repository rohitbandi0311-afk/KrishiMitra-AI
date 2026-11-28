"""FastAPI application entry point for KrishiMitra AI."""

import logging
from functools import lru_cache
from typing import Literal

from fastapi import FastAPI, File, HTTPException, UploadFile
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool

from .crop_advisory.service import (
    AdvisoryRequest,
    AdvisoryResponse,
    get_advisory,
)
from .crop_advisory.voice_query import (
    VoiceAskRequest,
    VoiceAskResponse,
    answer_voice_question,
)
from .inference import (
    CLASS_NAMES_PATH,
    MODEL_PATH,
    ImageValidationError,
    InferenceError,
    ModelUnavailableError,
    PredictionResult,
    TFLitePredictor,
)

logger = logging.getLogger(__name__)
MAX_UPLOAD_BYTES = 10 * 1024 * 1024


class RankedPredictionResponse(BaseModel):
    label: str
    crop: str | None
    disease: str
    confidence: float


class PredictionResponse(BaseModel):
    predicted_disease: str | None
    crop: str | None
    confidence: float
    top_3_predictions: list[RankedPredictionResponse]
    status: Literal["confident", "uncertain"]


@lru_cache(maxsize=1)
def get_predictor() -> TFLitePredictor:
    return TFLitePredictor()

app = FastAPI(
    title="KrishiMitra AI",
    description="A crop disease classifier powered by TensorFlow Lite.",
    version="0.1.0",
)


@app.get("/health")
def health_check() -> dict[str, str | bool]:
    """Report API health and whether model inference can be initialized."""
    assets_available = MODEL_PATH.is_file() and CLASS_NAMES_PATH.is_file()
    if not assets_available:
        return {
            "status": "degraded",
            "model_assets_available": False,
            "inference_ready": False,
        }
    try:
        get_predictor()
    except ModelUnavailableError as exc:
        logger.warning("Inference model is unavailable: %s", exc)
        return {
            "status": "degraded",
            "model_assets_available": True,
            "inference_ready": False,
        }
    return {
        "status": "ok",
        "model_assets_available": True,
        "inference_ready": True,
    }


@app.post("/predict", response_model=PredictionResponse)
async def predict(file: UploadFile = File(...)) -> PredictionResponse:
    """Classify an uploaded leaf image without returning treatment advice."""
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=415, detail="Upload must be an image.")

    image_bytes = await file.read(MAX_UPLOAD_BYTES + 1)
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image is empty.")
    if len(image_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds the 10 MiB upload limit.")

    try:
        predictor = await run_in_threadpool(get_predictor)
        result: PredictionResult = await run_in_threadpool(
            predictor.predict, image_bytes
        )
    except ImageValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except ModelUnavailableError as exc:
        logger.error("Prediction unavailable: %s", exc)
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except InferenceError as exc:
        logger.exception("Prediction failed.")
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return PredictionResponse(
        predicted_disease=result.predicted_disease,
        crop=result.crop,
        confidence=result.confidence,
        top_3_predictions=[
            RankedPredictionResponse(
                label=prediction.label,
                crop=prediction.crop,
                disease=prediction.disease,
                confidence=prediction.confidence,
            )
            for prediction in result.top_3_predictions
        ],
        status=result.status,
    )


@app.post("/advisory", response_model=AdvisoryResponse)
def crop_advisory(request: AdvisoryRequest) -> AdvisoryResponse:
    """Return curated advisory information without changing classifier output."""
    return get_advisory(request)


@app.post("/voice/ask", response_model=VoiceAskResponse)
def voice_ask(request: VoiceAskRequest) -> VoiceAskResponse:
    """Match a typed or transcribed question to the curated advisory catalog."""
    return answer_voice_question(request)
