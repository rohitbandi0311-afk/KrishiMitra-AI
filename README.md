<!--
  KrishiMitra AI — faculty-review README
  Keep claims aligned with the implementation and documented model limitations.
-->

<div align="center">
  <img src="docs/assets/krishimitra-banner.svg" alt="KrishiMitra AI — Crop disease insights, clearer guidance, local languages" width="100%" />
  <br/>
  <img src="docs/assets/animated-feature-icons.svg" alt="Animated 3D crop scan, AI, voice and agriculture feature icons" width="88%" />

  <p>
    <strong>Multilingual crop disease detection & source-backed crop guidance</strong>
  </p>
  <p>
    A farmer-focused prototype that combines leaf-image classification,
    curated crop knowledge and multilingual question matching.
  </p>

  <p>
    <a href="#project-at-a-glance">Project overview</a> ·
    <a href="#the-problem">Problem</a> ·
    <a href="#what-we-built">Solution</a> ·
    <a href="#system-architecture">Architecture</a> ·
    <a href="#run-locally">Run locally</a> ·
    <a href="#responsible-use--current-limitations">Limitations</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/AVISHKAAR-Season%204-16a36a?style=flat-square" alt="Avishkaar Season 4" />
    <img src="https://img.shields.io/badge/Frontend-React%20%7C%20Vite%20%7C%20TypeScript-3178c6?style=flat-square&logo=react&logoColor=white" alt="React Vite TypeScript" />
    <img src="https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/ML-LiteRT-ff9d00?style=flat-square" alt="LiteRT" />
    <img src="https://img.shields.io/badge/Languages-English%20%7C%20Telugu%20%7C%20Hindi-7b61a8?style=flat-square" alt="English Telugu Hindi" />
  </p>
</div>


<div align="center">
  <h2>🌾 From a leaf photo to clearer next steps</h2>
  <p><strong>One connected workflow. Three practical capabilities. Clear boundaries around AI.</strong></p>
  <table>
    <tr>
      <td align="center" width="25%">
        <h3>📷 01 · SCAN</h3>
        <strong>Leaf image</strong><br/>
        Upload a supported leaf image and receive a model prediction with confidence information.
      </td>
      <td align="center" width="25%">
        <h3>🧠 02 · UNDERSTAND</h3>
        <strong>Crop insight</strong><br/>
        Keep model classification separate from the curated crop-advisory knowledge layer.
      </td>
      <td align="center" width="25%">
        <h3>🌱 03 · GUIDANCE</h3>
        <strong>Useful next steps</strong><br/>
        Retrieve available, source-maintained guidance for supported crop and disease topics.
      </td>
      <td align="center" width="25%">
        <h3>🎙️ 04 · CONNECT</h3>
        <strong>Local languages</strong><br/>
        Ask questions in English, Telugu or Hindi using text or supported browser voice features.
      </td>
    </tr>
  </table>
</div>

### What judges can review

| Review area | What to look for |
|---|---|
| **Problem–solution fit** | A farmer-oriented flow that brings leaf screening and accessible crop information into one interface. |
| **Technical implementation** | React + TypeScript frontend, FastAPI backend and LiteRT model inference. |
| **Responsible AI design** | Confidence-aware output, an uncertainty threshold, and a separate advisory layer rather than presenting a prediction as a diagnosis. |
| **Knowledge quality** | Curated advisory coverage with documented source notes and explicit gaps. |
| **Reproducibility** | Local setup, API endpoints and test commands documented below. |

> **A transparent prototype, not an overclaimed product:** the current README documents supported classes, the 70% uncertainty threshold, advisory coverage and known model limitations. No model-accuracy percentage is claimed without a ground-truth evaluation.


---

## Project at a glance

| | |
|---|---|
| **Project** | KrishiMitra AI |
| **Domain** | AI for Agriculture |
| **Core idea** | Help farmers screen supported leaf images and access understandable, localized crop guidance |
| **Interface** | React + Vite + TypeScript |
| **API** | Python + FastAPI |
| **Inference** | LiteRT (TensorFlow Lite) |
| **Languages** | English, Telugu and Hindi |
| **Project lead** | Rohith Bandi |

## The problem

Crop-health issues can be difficult to recognize early. Farmers may also have limited access to agricultural experts, and delayed identification can contribute to crop loss and reduced income.

KrishiMitra AI focuses on three practical challenges:

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>🌿 Early identification</h3>
      A farmer may not know what a visible leaf symptom indicates or what to check next.
    </td>
    <td width="33%" valign="top">
      <h3>🤝 Access to guidance</h3>
      Agricultural expertise and understandable information may not always be readily available.
    </td>
    <td width="33%" valign="top">
      <h3>🌐 Language access</h3>
      Useful information is more approachable when farmers can interact in a familiar language.
    </td>
  </tr>
</table>

## What we built

KrishiMitra AI brings three connected capabilities into one web application.

| Capability | Farmer-facing experience | Implementation |
|---|---|---|
| **📷 Leaf scan** | Upload a leaf image and view a predicted class, confidence and top-three scores. | LiteRT image classifier exposed through `POST /predict`. |
| **🌱 Crop Doctor** | Access curated guidance for supported crop-disease topics. | Source-maintained advisory catalog exposed through `POST /advisory`. |
| **🎙️ Voice Mitra** | Ask a question by typing or using browser voice features in English, Telugu or Hindi. | Question matching against the curated catalog through `POST /voice/ask`. |

> **Important design choice:** prediction and advisory are separate. The ML model classifies an image; the advisory layer retrieves or matches reviewed knowledge. The system does not treat a model prediction as a confirmed diagnosis.

## Demo evidence

The current prototype has been exercised through these demonstration flows:

| Demo | Observed result | What this demonstrates |
|---|---|---|
| **Leaf-image screening** | The bundled sample image was processed by the real LiteRT pipeline and returned a Tomato Late Blight prediction with a 99.7% score in that run. | The exported model loads and produces a prediction through the application pipeline. This single image is a smoke test, not an accuracy measurement or confirmed diagnosis. |
| **English Crop Doctor** | A typed question about tomato late blight returned symptoms, possible causes, preventive measures, safe next steps and an NC State Extension reference. | The advisory layer can retrieve supported, referenced information. |
| **Telugu Voice Mitra** | A typed Telugu question about tomato late blight returned Telugu advisory content. | The multilingual question-and-response flow works for this tested example. |
| **Hindi Voice Mitra** | A typed Hindi question about tomato late blight returned Hindi advisory content. | The multilingual question-and-response flow works for this tested example. |

**Demo note:** The English, Telugu and Hindi tests above used typed questions. The interface exposes browser voice controls, but microphone recognition and spoken playback should be tested separately on the presentation device before claiming a complete voice-input demonstration.

For a live presentation, use this sequence: (1) upload a supported leaf image, (2) explain the predicted class and confidence as a screening result, (3) ask the Crop Doctor a tomato late-blight question, and (4) repeat the advisory question in Telugu and Hindi.

## System architecture

```mermaid
flowchart TB
    U["Farmer"] --> UI["React + Vite + TypeScript"]
    UI --> API["FastAPI application"]
    API --> ML["LiteRT image inference"]
    API --> KB["Curated crop advisory"]
    API --> VM["Voice Mitra question matching"]
    ML --> P["Predicted class + confidence + top 3"]
    KB --> G["Supported, referenced guidance"]
    VM --> G
    P --> UI
    G --> UI
```

### Technology stack

| Layer | Tools | Responsibility |
|---|---|---|
| Frontend | React, Vite, TypeScript | Farmer-facing dashboard and interactions |
| Backend | Python, FastAPI | API routes and application logic |
| ML inference | LiteRT / TensorFlow Lite | Leaf-image classification |
| Knowledge | Curated advisory resources | Supported crop and disease information |
| Voice | Browser speech recognition and synthesis | Voice input/output where browser support is available |

## Model transparency

The current exported model and API pipeline have the following documented behavior:

- Input tensor: float32 `[1, 224, 224, 3]` RGB.
- Output: 10 classes.
- Input images are converted to RGB and resized to `224 × 224`.
- Normalization is embedded in the model graph as `pixel / 127.5 - 1`; the API passes resized RGB pixel values in the `[0, 255]` range.
- Prediction confidence and top-three scores are returned as percentages.
- A top score below **70%** is marked **uncertain**; the primary crop and disease are omitted.

The model file does not record its original training-time resize/interpolation configuration. The API's bilinear resize should be checked against the original training pipeline before validation results are treated as directly comparable.

## Responsible use & current limitations

We want the system's boundaries to be as clear as its capabilities.

- A model prediction is an initial screening result, **not a confirmed diagnosis**.
- The classifier only supports the classes represented by the current model; it is not a universal crop-disease detector.
- Low-confidence predictions are explicitly marked uncertain.
- Advisory responses are limited to the reviewed catalog. Unsupported or ambiguous questions do not receive invented disease-specific advice.
- Advisory entries do not prescribe pesticides, chemical dosages or treatment schedules.
- Voice recognition and speech quality depend on browser support and language availability.
- The real-model smoke test is not an accuracy evaluation; no accuracy percentage is claimed here. The 99.7% score shown in the demo is the confidence for one sample prediction, not model accuracy.

### Advisory coverage

Disease-specific referenced information is currently documented for tomato early blight, late blight and bacterial spot, plus maize common rust and northern corn leaf blight. Grape black rot and Esca are recognized but return limited, general-only guidance pending source review.

See **[Crop advisory sources and coverage notes](docs/crop-advisory-sources.md)** for the maintained references.

## Run locally

### 1. Clone the repository

```bash
git clone https://github.com/rohitbandi0311-afk/KrishiMitra-AI.git
cd KrishiMitra-AI
```

### 2. Prepare model assets

Place these files in `backend/app/models/`:

- `krishimitra_model.tflite`
- `class_names.json`

The class-name JSON may be a list, integer-indexed mapping, or an object containing `class_names`, `classes` or `labels`. Entries may include a label and optional crop and disease values.

### 3. Install dependencies and start the API

**Windows PowerShell**

```powershell
python -m pip install -r requirements.txt
python -m uvicorn backend.app.main:app --reload
```

The API is available at `http://127.0.0.1:8000`.

| Method & endpoint | Purpose |
|---|---|
| `GET /health` | Checks model asset presence and inference runtime initialization. |
| `POST /predict` | Accepts an image in the multipart `file` field and returns classification results. |
| `POST /advisory` | Returns curated guidance for a model label and language. |
| `POST /voice/ask` | Matches a farmer's question against the curated advisory catalog. |

### 4. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. Its `/api` development proxy forwards requests to the backend at `http://127.0.0.1:8000`.

To connect a hosted API, set `VITE_API_BASE_URL` in `frontend/.env.local` and configure backend CORS if the frontend and API use different origins.

## Tests

Run backend API and inference tests from the project root:

```powershell
python -m pip install -r requirements-dev.txt
python -m unittest discover -s backend/tests -p "test_*.py"
```

Run the real-model smoke test separately:

```powershell
python -m backend.tests.real_model_smoke
```

It prints the model output for `data/sample_leaf.jpg`; no ground-truth label is supplied, so this is **not** an accuracy test.

Run frontend scan-flow tests from `frontend/`:

```powershell
npm test
```

## Repository map

```text
KrishiMitra-AI/
├── ml/                         # Model development and ML utilities
├── backend/
│   └── app/
│       ├── models/             # Model and class-label assets
│       ├── crop_advisory/      # Curated, localized advisory content
│       ├── inference.py        # Image preprocessing and LiteRT inference
│       └── main.py             # FastAPI application entry point
├── frontend/                   # React + Vite + TypeScript application
├── data/
│   └── kb/                     # Crop and disease knowledge resources
├── docs/                       # Project and advisory documentation
│   └── assets/                 # README visual assets
└── README.md
```

## Project direction

The codebase is organized to support continued work on model development, farmer-facing features, localized knowledge resources and broader crop coverage. New disease-specific guidance should be added only after source review and validation.

## Project lead

<div align="center">
  <h3>Rohith Bandi</h3>
  <p>Project Lead · KrishiMitra AI</p>
  <a href="https://github.com/rohitbandi0311-afk">GitHub</a> &nbsp;·&nbsp;
  <a href="https://www.linkedin.com/in/itsrohith010/">LinkedIn</a>
  <br/><br/>
  <em>Building practical AI experiences for agriculture.</em>
</div>

---

<div align="center">
  <strong>🌱 KrishiMitra AI</strong><br/>
  <sub>Crop intelligence designed around farmers — with transparency about what the prototype can and cannot do.</sub>
</div>
