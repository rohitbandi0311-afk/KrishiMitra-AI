# KrishiMitra AI

KrishiMitra AI is a multilingual crop disease detection application intended to help farmers identify possible crop diseases from plant images and access practical, language-appropriate guidance.

## Objectives

- Support image-based identification of crop diseases.
- Make results and recommended next steps accessible in multiple languages.
- Provide an approachable foundation that can grow to include crop-specific knowledge and additional model capabilities.
- Keep model assets, API services, user-facing application code, and knowledge resources organized separately.

## Technology stack

- **Backend:** Python and FastAPI for the application API.
- **Machine learning:** LiteRT (TensorFlow Lite) for image classification.
- **Frontend:** React, Vite, and TypeScript under `frontend/`.
- **Knowledge resources:** Curated content under `data/kb/`.

The backend exposes `/health`, image classification at `/predict`, curated crop guidance at `/advisory`, and a question-matching endpoint at `/voice/ask`. The frontend provides a multilingual image-upload dashboard, Crop Doctor guidance, and Voice Mitra in English, Telugu, and Hindi.

## Project structure

```text
krishimitra-ai/
├── ml/                         # Model development and ML utilities
├── backend/
│   └── app/
│       ├── models/             # Model and class-label assets
│       ├── crop_advisory/      # Curated, localized Crop Doctor content
│       ├── inference.py        # Image preprocessing and TFLite inference
│       ├── __init__.py
│       └── main.py             # FastAPI application entry point
├── frontend/                   # React + Vite + TypeScript dashboard
├── data/
│   └── kb/                     # Crop and disease knowledge resources
├── docs/                       # Project and advisory-source documentation
├── README.md
└── .gitignore
```

## Model assets

Place the exported model and its class-name mapping in `backend/app/models/`:

- `krishimitra_model.tflite`
- `class_names.json`

The class-name JSON can be a list of labels, an integer-indexed mapping, or an object containing a `class_names`, `classes`, or `labels` list. Class entries may be strings or objects with a label and optional `crop` and `disease` values. Labels using the `Crop___Disease` convention are split into crop and disease fields.

## Run the API

```powershell
python -m pip install -r requirements.txt
python -m uvicorn backend.app.main:app --reload
```

- `GET /health` reports whether the model assets are present and the inference runtime can initialize the model.
- `POST /predict` accepts an image file in the multipart `file` field. Images are converted to RGB and resized to 224x224.
- Prediction confidence and top-3 scores are returned as percentages. A top score below 70% is marked `uncertain`; the primary crop and disease are then omitted. This endpoint remains classification-only.
- `POST /advisory` accepts a model `label`, `confidence` (percentage), and `language` (`en`, `te`, or `hi`). It does not alter `/predict`; under 70% confidence it returns a warning and no disease-specific details. Source-backed guidance and its references are maintained separately in `backend/app/crop_advisory/`; see [the source and coverage notes](docs/crop-advisory-sources.md).
- `POST /voice/ask` accepts a `question` and `language` (`en`, `te`, or `hi`) and matches disease names to that same curated catalog. It does not infer a diagnosis or generate new agricultural advice: ambiguous questions ask the farmer to clarify, and unsupported questions return no advisory.
- Advisory entries do not recommend pesticides, chemical dosages, or treatment schedules. Tomato early blight, late blight, bacterial spot, maize common rust, and northern corn leaf blight have cited disease-specific information. Grape black rot and Esca are recognized but deliberately return limited, general-only guidance pending source review.

The exported model accepts a float32 `[1, 224, 224, 3]` RGB tensor and has a 10-class output. Its graph embeds normalization (`pixel / 127.5 - 1`), so the API passes resized RGB pixels in the `[0, 255]` range without scaling them again. The model file does not record its original training-time resize/interpolation configuration; confirm that the API's bilinear resize matches that pipeline before treating validation results as directly comparable.

To send one labeled or unlabeled image to a running API:

```powershell
python backend/scripts/predict_image.py path\to\leaf.jpg --actual-class "Tomato___Early_blight"
```

Omit `--actual-class` when the ground-truth label is unknown. The script prints the API's status, predicted class, confidence, and top-3 output without inventing a ground-truth result.

## Run the frontend

Start the backend in one PowerShell terminal:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload
```

Then start the React app in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. Its `/api` development proxy forwards health checks, image predictions, advisory requests, and Voice Mitra questions to the backend at `http://127.0.0.1:8000`. Set `VITE_API_BASE_URL` in `frontend/.env.local` when the API is hosted elsewhere; configure backend CORS if the deployed frontend and API use different origins.

Voice Mitra uses the browser's built-in speech recognition and speech synthesis where available; no paid speech API or API key is required. Recognition support and language quality vary by browser. Depending on the browser, microphone audio may be processed by its own speech provider; only the recognized question text is submitted to the KrishiMitra API. Typed questions remain available if microphone recognition is unsupported or denied.

## Run regression tests

Install the backend test client dependencies and run the API/inference tests from the project root:

```powershell
python -m pip install -r requirements-dev.txt
python -m unittest discover -s backend/tests -p "test_*.py"
```

Run the real-model smoke test separately with the supplied sample image:

```powershell
python -m backend.tests.real_model_smoke
```

The smoke test prints the model output for `data/sample_leaf.jpg`; it has no supplied ground-truth label and is not an accuracy test. Frontend scan-flow tests run from the `frontend/` directory:

```powershell
npm test
```
