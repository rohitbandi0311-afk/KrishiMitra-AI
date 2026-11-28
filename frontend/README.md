# KrishiMitra AI frontend

React, Vite, and TypeScript interface for the KrishiMitra crop-health API.

## Run locally

Start the backend from the repository root in one terminal:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload
```

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal. The development server proxies `/api/health` and `/api/predict` to `http://127.0.0.1:8000`. Set `VITE_API_BASE_URL` in `.env.local` to use another API origin; a deployed cross-origin API must allow the frontend origin through CORS.

The upload control accepts one image and sends it as the `file` multipart field. Mobile devices can use the camera capture control. The interface displays only responses returned by the API; it does not invent predictions or treatment recommendations.

## Checks

```powershell
npm run lint
npm run build
```
