<!--
  KrishiMitra AI — repository landing page
  Keep this README aligned with the implementation and documented model limits.
-->

<div align="center">

# 🌱 KrishiMitra AI

### Multilingual crop disease detection and source-backed crop guidance

**Helping farmers take a clearer first step toward understanding crop health.**

<p>
  <img src="https://img.shields.io/badge/Project-AI%20for%20Agriculture-2f6b45?style=for-the-badge" alt="AI for Agriculture" />
  <img src="https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="React and TypeScript" />
  <img src="https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/ML-LiteRT-ff9d00?style=for-the-badge" alt="LiteRT" />
</p>

<p>
  <a href="#-what-is-krishimitra-ai">Overview</a> ·
  <a href="#-key-capabilities">Features</a> ·
  <a href="#-how-it-works">Architecture</a> ·
  <a href="#-getting-started">Setup</a> ·
  <a href="#-current-scope-and-limitations">Limitations</a>
</p>

</div>

---

## 🌾 What is KrishiMitra AI?

KrishiMitra AI is a multilingual crop disease detection application designed to help farmers identify **possible crop diseases from plant-leaf images** and access practical, language-appropriate guidance.

The project brings together image classification, curated crop knowledge, and multilingual question matching in one farmer-oriented application.

> **Project focus:** accessible crop-health information in English, Telugu, and Hindi — with clear uncertainty handling and source-backed advisory content.

## ✨ Key capabilities

| Capability | What it does |
|---|---|
| 📷 **Leaf image classification** | Accepts a leaf image and returns the model's predicted class, confidence, and top-three scores. |
| 🌿 **Crop Doctor advisory** | Provides curated guidance for supported crop-disease topics, with references maintained separately from model inference. |
| 🎙️ **Voice Mitra** | Supports typed questions and browser-based voice interaction in English, Telugu, and Hindi. |
| 🌐 **Multilingual experience** | Makes the application and its supported guidance accessible across three languages. |
| 🛡️ **Uncertainty handling** | Marks predictions below the 70% confidence threshold as uncertain and withholds disease-specific advisory details. |

## 🧭 How it works

```mermaid
flowchart LR
    A["👩‍🌾 Farmer"] --> B["React + Vite Frontend"]
    B --> C["FastAPI Backend"]
    C --> D["LiteRT Image Classifier"]
    C --> E["Curated Crop Advisory"]
    C --> F["Voice Mitra Question Matching"]
    D --> G["Prediction + Confidence"]
    E --> H["Referenced Guidance"]
    F --> H
    G --> B
    H --> B
```

The classifier and the advisory system are separate: the model predicts a class, while advisory endpoints retrieve or match information from the curated knowledge resources.

## 🧰 Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, TypeScript |
| Backend API | Python, FastAPI |
| Machine learning | LiteRT (TensorFlow Lite) |
| Knowledge resources | Curated content in `data/kb/` and `backend/app/crop_advisory/` |
| Voice interaction | Browser speech recognition and speech synthesis where supported |

## 🗂️ Project structure

```text
KrishiMitra-AI/
├── ml/                         # Model development and ML utilities
├── backend/
│   └── app/
│       ├── models/             # Model and class-label assets
│       ├── crop_advisory/      # Curated, localized Crop Doctor content
│       ├── inference.py        # Image preprocessing and TFLite inference
│       └── main.py             # FastAPI application entry point
├── frontend/                   # React + Vite + TypeScript dashboard
├── data/
│   └── kb/                     # Crop and disease knowledge resources
├── docs/                       # Project and advisory-source documentation
├── README.md
└── .gitignore
```

## 🚀 Getting started

### 1. Clone the repository

```bash
git clone https://github.com/rohitbandi0311-afk/KrishiMitra-AI.git
cd KrishiMitra-AI
```

### 2. Prepare the model assets

Place the exported model and class-name mapping in `backend/app/models/`:

- `krishimitra_model.tflite`
- `class_names.json`

The class-name JSON can be a list of labels, an integer-indexed mapping, or an object containing a `class_names`, `classes`, or `labels` list. Class entries may be strings or objects with a label and optional `crop` and `disease` values. Labels using the `Crop___Disease` convention are split into crop and disease fields.

### 3. Install backend dependencies and start the API

**Windows PowerShell**

```powershell
python -m pip install -r requirements.txt
python -m uvicorn backend.app.main:app --reload
```

The API runs locally at `http://127.0.0.1:8000`.

| Endpoint | Purpose |
|---|---|
| `GET /health` | Reports whether model assets are present and the inference runtime can initialize the model. |
| `POST /predict` | Accepts an image in the multipart `file` field and returns classification results. |
| `POST /advisory` | Returns curated guidance for a model label and language. |
| `POST /voice/ask` | Matches a farmer's question to the curated advisory catalog. |

### 4. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite.

The Vite `/api` development proxy forwards health checks, image predictions, advisory requests, and Voice Mitra questions to `http://127.0.0.1:8000`.

To use an API hosted elsewhere, set `VITE_API_BASE_URL` in `frontend/.env.local` and configure backend CORS if the frontend and API use different origins.

## 🧪 Testing

Install the backend test dependencies and run the API/inference tests from the project root:

```powershell
python -m pip install -r requirements-dev.txt
python -m unittest discover -s backend/tests -p "test_*.py"
```

Run the real-model smoke test separately:

```powershell
python -m backend.tests.real_model_smoke
```

The smoke test prints the model output for `data/sample_leaf.jpg`. It has no supplied ground-truth label and is **not** an accuracy test.

Run frontend scan-flow tests from `frontend/`:

```powershell
npm test
```

## 🧠 Model and prediction details

- The exported model accepts a float32 `[1, 224, 224, 3]` RGB tensor and has a **10-class output**.
- Its graph embeds normalization (`pixel / 127.5 - 1`), so the API passes resized RGB pixels in the `[0, 255]` range without scaling them again.
- Images are converted to RGB and resized to `224 × 224`.
- Prediction confidence and top-three scores are returned as percentages.
- A top score below **70%** is marked `uncertain`; the primary crop and disease are omitted.
- The model file does not record its original training-time resize/interpolation configuration. Confirm that the API's bilinear resize matches that pipeline before treating validation results as directly comparable.

To test one image against a running API:

```powershell
python backend/scripts/predict_image.py path\to\leaf.jpg --actual-class "Tomato___Early_blight"
```

Omit `--actual-class` when the ground-truth label is unknown. The script prints the API status, predicted class, confidence, and top-three output without inventing a ground-truth result.

## 📚 Advisory and Voice Mitra

- `POST /advisory` accepts a model `label`, `confidence` (percentage), and `language` (`en`, `te`, or `hi`). Below 70% confidence it returns a warning and no disease-specific details.
- `POST /voice/ask` accepts a `question` and `language` (`en`, `te`, or `hi`). It matches disease names to the same curated catalog; it does not infer a diagnosis or generate new agricultural advice.
- Ambiguous questions ask the farmer to clarify. Unsupported questions return no advisory.
- Voice Mitra uses browser speech recognition and speech synthesis where available. Recognition support and language quality vary by browser. Depending on the browser, microphone audio may be processed by its speech provider; only the recognized question text is submitted to the KrishiMitra API. Typed questions remain available if microphone recognition is unsupported or denied.

### Advisory coverage and safety boundaries

Advisory entries do not recommend pesticides, chemical dosages, or treatment schedules.

Tomato early blight, late blight, bacterial spot, maize common rust, and northern corn leaf blight have cited disease-specific information. Grape black rot and Esca are recognized but deliberately return limited, general-only guidance pending source review.

See **[Crop advisory sources and coverage notes](docs/crop-advisory-sources.md)** for the maintained references.

## ⚠️ Current scope and limitations

KrishiMitra AI is a developing project. Its classifier supports the classes represented by its current model; it should not be treated as a universal crop-disease diagnostic system.

- A prediction is a model result, not a confirmed diagnosis.
- Low-confidence predictions are explicitly treated as uncertain.
- Advisory content is limited to the reviewed catalog and supported topics.
- Voice recognition and speech quality depend on browser support.
- The real-model smoke test is not an accuracy evaluation.

## 🛣️ Project direction

The repository is organized to support continued work on model development, farmer-facing features, localized knowledge resources, and additional crop coverage. Any expansion of disease-specific guidance should follow source review and validation.

## 👨‍💻 Project maintainer

<div align="center">

**Rohith Bandi**  
Project creator · KrishiMitra AI

[GitHub](https://github.com/rohitbandi0311-afk) · [LinkedIn](https://www.linkedin.com/in/itsrohith010/)

</div>

---

<div align="center">

**🌱 KrishiMitra AI — practical crop intelligence, designed around farmers.**

</div>
