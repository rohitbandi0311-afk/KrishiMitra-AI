<!--
  KrishiMitra AI — project README
  Keep every capability, metric and deployment claim aligned with the code.
-->

<div align="center">
  <img src="docs/assets/krishimitra-banner.svg" alt="KrishiMitra AI — crop disease screening and farmer guidance" width="100%" />
  <br/>
  <img src="docs/assets/animated-feature-icons.svg" alt="Crop scanning, AI, voice and agriculture feature icons" width="88%" />

  <h1>🌱 KrishiMitra AI</h1>
  <p><strong>Crop disease screening. Understandable guidance. Local-language access.</strong></p>
  <p>A farmer-focused AI prototype that combines leaf-image classification with a separate, curated crop-advisory knowledge layer.</p>

  <p>
    <img src="https://img.shields.io/badge/AVISHKAAR-Season%204-168653?style=for-the-badge" alt="Avishkaar Season 4" />
    <img src="https://img.shields.io/badge/React-Vite-3178c6?style=for-the-badge&logo=react&logoColor=white" alt="React and Vite" />
    <img src="https://img.shields.io/badge/TypeScript-Frontend-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/LiteRT-Model-orange?style=for-the-badge" alt="LiteRT" />
  </p>
  <p>
    <a href="#-what-is-krishimitra">Overview</a> ·
    <a href="#-features">Features</a> ·
    <a href="#-how-it-works">How it works</a> ·
    <a href="#-supported-model-classes">Supported classes</a> ·
    <a href="#-run-locally">Run locally</a> ·
    <a href="#-responsible-ai--limitations">Limitations</a>
  </p>
</div>

---

## 🌾 What is KrishiMitra?

KrishiMitra AI is a multilingual crop-health screening and information prototype designed around a simple farmer workflow:

1. **Upload a leaf photo** from a supported crop.
2. **Review the model's prediction** and confidence information.
3. **Explore relevant crop guidance** from a curated knowledge catalog.
4. **Ask a follow-up question** in English, Telugu or Hindi using the available text and browser voice interface.

The goal is to make an initial crop-health check easier to access—not to replace an agricultural expert, laboratory diagnosis or local extension service.

> **Important:** KrishiMitra provides an AI-generated image classification for screening. It is not a confirmed diagnosis. Advisory content is a separate curated knowledge layer and is not generated from the model's confidence score.

## ✨ Features

| Feature | What it does | Implementation |
|---|---|---|
| 📷 **Leaf image screening** | Accepts an image and returns a predicted class, confidence and top-three predictions. | LiteRT / TensorFlow Lite inference |
| 🧭 **Confidence-aware result** | Marks predictions below the configured 70% threshold as uncertain. | Backend inference logic |
| 🌱 **Crop Doctor** | Retrieves available crop and disease information from a maintained advisory catalog. | Curated advisory service |
| 🎙️ **Voice Mitra** | Matches a typed or transcribed farmer question to relevant advisory information. | Voice-question API and browser speech features |
| 🌐 **Three-language interface** | Provides English, Telugu and Hindi content for supported flows. | React frontend and localized advisory content |
| 📊 **Scan dashboard** | Shows a browser-local summary and recent scan history. | Client-side browser storage |
| 📚 **Knowledge center** | Presents educational crop information and source-status context. | Curated frontend and backend content |

### Why separate prediction from advice?

The image model answers: **“Which supported class does this image most resemble?”**

The advisory service answers: **“What reviewed information is available for this crop or disease topic?”**

Keeping these responsibilities separate makes the system easier to explain, review and improve. A high model confidence score does not make an advisory entry more authoritative.

## 🧑‍🌾 The problem we are addressing

Farmers may have difficulty recognizing visible crop symptoms, finding understandable information quickly, or accessing guidance in a familiar language. KrishiMitra explores how a lightweight image-screening workflow and localized educational information can help with the first step.

| Challenge | KrishiMitra approach |
|---|---|
| Unfamiliar leaf symptoms | Image-based screening for a defined set of classes |
| Difficult-to-find information | A searchable, curated crop-advisory layer |
| Language barriers | English, Telugu and Hindi support in implemented flows |
| Overconfident AI answers | Confidence threshold, uncertainty state and explicit limitations |

## 🧩 How it works

```mermaid
flowchart TD
    A["Farmer opens KrishiMitra"] --> B["React + Vite web interface"]
    B --> C{"Choose a task"}
    C --> D["Upload leaf image"]
    C --> E["Ask Crop Doctor / Voice Mitra"]
    D --> F["FastAPI /predict"]
    F --> G["Image validation and 224 × 224 RGB preprocessing"]
    G --> H["LiteRT model inference"]
    H --> I["Class, confidence and top-three scores"]
    I --> J["Confidence threshold: 70%"]
    J --> K["Screening result shown in interface"]
    E --> L["FastAPI /advisory or /voice/ask"]
    L --> M["Curated advisory knowledge"]
    M --> N["Available localized guidance and references"]
```

### Technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React, Vite, TypeScript | User interface, scan workflow and dashboard |
| Backend | Python, FastAPI, Uvicorn | API endpoints and application logic |
| Model runtime | LiteRT / TensorFlow Lite | On-device-style local server inference from the exported model |
| Image processing | Pillow, NumPy | Image decoding, RGB conversion and tensor preparation |
| Advisory | Curated knowledge catalog | Retrieval of available crop and disease information |
| Voice experience | Browser speech capabilities and question-matching API | Speech interaction where supported by the browser |

## 🧪 Demo evidence

The project has been exercised locally with the real exported model and application API.

| Test performed | Observed result | What it demonstrates |
|---|---|---|
| Sample leaf image smoke test | The bundled sample image returned **Tomato Late Blight** with a **99.7% confidence score** in that run. | The model loaded and produced an inference result for this sample. |
| Health endpoint | Returned `status: ok`, `model_assets_available: true` and `inference_ready: true` while the backend was running. | The API could initialize its model assets and inference runtime at that time. |
| Telugu advisory example | A typed Telugu question about tomato late blight returned localized advisory content. | The tested Telugu text-question flow worked. |
| Hindi advisory example | A typed Hindi question about tomato late blight returned localized advisory content. | The tested Hindi text-question flow worked. |

**How to interpret these results:** the 99.7% value is the model's confidence for one sample prediction, not model accuracy. These are functional smoke tests, not a held-out evaluation or a field trial. Voice input and spoken output should be tested separately on the device and browser used for a live demonstration.

## 🧠 Model details

| Property | Current implementation |
|---|---|
| Model file | `backend/app/models/krishimitra_model.tflite` |
| Class mapping | `backend/app/models/class_names.json` |
| Input tensor | `[1, 224, 224, 3]` |
| Input data type | `float32` for the inspected model |
| Image format | RGB |
| Resize dimensions | 224 × 224 |
| Output classes | 10 |
| Uncertainty threshold | 70% |

The backend converts uploaded images to RGB, resizes them to 224 × 224 using bilinear interpolation and prepares the input tensor for the model. The exported model contains its own normalization operations; the backend supplies RGB pixel values.

The model's original training-time resize/interpolation configuration has not yet been independently confirmed. The preprocessing pipeline should be compared with the training pipeline before making claims about evaluation performance.

### Supported model classes

The current class-label file contains these 10 output classes:

| Crop | Supported classes |
|---|---|
| 🍅 Tomato | Healthy · Early blight · Late blight · Bacterial spot |
| 🌽 Corn (maize) | Healthy · Common rust · Northern leaf blight |
| 🍇 Grape | Healthy · Black rot · Esca (Black Measles) |

The class list describes what the classifier can output. It does **not** mean every class has equally detailed, source-reviewed advisory coverage.

## 📚 Advisory sources and coverage

The advisory feature uses a fixed, curated knowledge module. It does not generate disease-control advice with an external generative AI service.

| Crop / disease topic | Advisory coverage |
|---|---|
| Tomato early blight | Disease-specific extension reference available |
| Tomato late blight | Disease-specific extension reference available |
| Tomato bacterial spot | Disease-specific extension reference available |
| Maize common rust | Disease-specific extension reference available |
| Northern corn leaf blight | Disease-specific extension reference available |
| Grape black rot | Limited general information; disease-specific guidance pending source review |
| Grape Esca | Limited general information; disease-specific guidance pending source review |
| Healthy classes | General educational information, not disease-specific guidance |

References include NC State Extension and the Crop Protection Network. Read the [advisory source and coverage notes](docs/crop-advisory-sources.md) for the reference list and important regional caveats.

The referenced material may not be directly suitable for every Indian growing region. Farmers should consult a local Krishi Vigyan Kendra (KVK) or agricultural extension worker before taking action. Telugu and Hindi advisory translations are provided for accessibility but have not yet been reviewed by agricultural subject-matter translators.

## 🚀 Run locally

### 1. Prerequisites

- Python 3.10 or a compatible Python version supported by the dependencies
- Node.js and npm
- Git

### 2. Clone the repository

```bash
git clone https://github.com/rohitbandi0311-afk/KrishiMitra-AI.git
cd KrishiMitra-AI
```

### 3. Set up the Python environment

**Windows PowerShell:**

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

If PowerShell blocks activation, run the project commands using the virtual-environment interpreter directly:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### 4. Check model assets

Confirm these files exist:

```text
backend/app/models/
├── krishimitra_model.tflite
└── class_names.json
```

The class-label order must match the model output indices. The backend checks that the number of class labels matches the model's output class count.

### 5. Start the backend

From the repository root:

```powershell
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

Useful backend URLs:

- Health check: [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)
- Interactive API docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 6. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://127.0.0.1:5173`).

For local development, the frontend uses its Vite API proxy to communicate with the backend. For a hosted backend, configure `VITE_API_BASE_URL` in the frontend environment and allow the deployed frontend origin in backend CORS settings.

## 🔌 API reference

The FastAPI application currently exposes these endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Reports API health, model asset availability and inference readiness |
| `POST` | `/predict` | Accepts an image in the multipart `file` field and returns the prediction, confidence, top-three scores and status |
| `POST` | `/advisory` | Returns curated advisory information for a requested label and language |
| `POST` | `/voice/ask` | Matches a typed or transcribed question against the advisory catalog |

Open `/docs` while the backend is running for the interactive OpenAPI/Swagger interface and request schemas.

## ✅ Tests

Install development dependencies from the repository root:

```powershell
python -m pip install -r requirements-dev.txt
```

Run backend tests:

```powershell
python -m unittest discover -s backend/tests -p "test_*.py"
```

Run the real-model smoke test:

```powershell
python -m backend.tests.real_model_smoke
```

Run frontend tests from `frontend/`:

```powershell
npm test
```

Build the frontend for production:

```powershell
npm run build
```

A smoke test checks that a sample can be processed. It does not establish accuracy, robustness across farms, or suitability for real-world decisions.

## 🗂️ Repository structure

```text
KrishiMitra-AI/
├── backend/
│   └── app/
│       ├── models/              # TFLite model and class-label mapping
│       ├── crop_advisory/       # Curated advisory and question matching
│       ├── inference.py         # Image preprocessing and model inference
│       └── main.py              # FastAPI routes
├── frontend/                    # React + Vite + TypeScript application
├── data/
│   └── kb/                      # Knowledge resources
├── docs/
│   ├── assets/                  # README visual assets
│   └── crop-advisory-sources.md # Advisory references and coverage notes
├── ml/                          # Model development resources
├── requirements.txt
├── requirements-dev.txt
└── README.md
```

## ⚠️ Responsible AI & limitations

- **Not a diagnosis:** predictions are screening outputs and must be checked by a qualified person.
- **Limited class coverage:** the model only predicts the 10 classes listed above; unfamiliar crops, diseases, backgrounds or image conditions may produce unreliable results.
- **Confidence is not correctness:** a high confidence score does not prove a prediction is correct.
- **Uncertainty handling:** predictions below the configured 70% threshold are marked uncertain.
- **Advisory coverage varies:** grape black rot and Esca currently have limited general guidance pending source review.
- **No chemical prescriptions:** the advisory feature does not recommend pesticides, chemical dosages or treatment schedules.
- **Regional relevance:** extension references may not represent local conditions in every Indian region.
- **Translation review:** Telugu and Hindi translations have not yet received agricultural subject-matter translator review.
- **Privacy:** the scan dashboard is described in the interface as browser-local; scan history can be removed by clearing it in the app or browser data. Do not upload sensitive personal information.

## 🛣️ Development roadmap

- [ ] Complete a held-out evaluation with labelled test images and publish the methodology and results.
- [ ] Compare API preprocessing against the original training pipeline.
- [ ] Collect and evaluate real phone photographs under varied lighting and backgrounds.
- [ ] Obtain agricultural subject-matter review for localized advisory translations.
- [ ] Expand source-reviewed disease guidance where reliable regional references are available.
- [ ] Complete production deployment and publish a verified public demo URL.
- [ ] Test browser microphone and speech playback across target devices and languages.

Roadmap items are planned work, not claims that these capabilities are already complete.

## 👨‍💻 Project

**KrishiMitra AI** · AI for Agriculture · Avishkaar Season 4

**Project Lead:** Rohith Bandi

- GitHub: [@rohitbandi0311-afk](https://github.com/rohitbandi0311-afk)
- Repository: [KrishiMitra-AI](https://github.com/rohitbandi0311-afk/KrishiMitra-AI)
- LinkedIn: [Rohith Bandi](https://www.linkedin.com/in/itsrohith010/)

---

<div align="center">
  <h3>🌱 Built with the belief that useful AI should be understandable, accessible and honest about its limits.</h3>
  <sub>KrishiMitra AI — a farmer-focused crop-health screening and guidance prototype.</sub>
</div>
