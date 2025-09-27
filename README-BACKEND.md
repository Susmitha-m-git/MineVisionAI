# README-BACKEND.md

MineVision AI FastAPI Backend

This backend provides detection APIs and a real-time WebSocket stream compatible with the existing frontend (no frontend changes required).

Features
- Endpoints:
  - GET /api/health -> {"status":"ok"}
  - POST /api/detect -> multipart form upload field "file"; returns {"detections":[{label,confidence,bbox:[x1,y1,x2,y2]},...]}
  - GET /api/stream-frame -> returns a simulated JPEG frame
  - WS /ws/stream -> streams ~4-5 FPS JSON: { frame: "<base64-jpeg>", detections: { detections: [...] } }
- Perception: ultralytics YOLO (default yolov8n.pt) loaded at startup.
- Simulation: cycles images under server/app/samples/ for streaming and frames.
- CORS: allows http://localhost:5173 and http://localhost:3000.

Directory
- server/app/main.py        FastAPI app and routes
- server/app/perception.py  YOLO loading and detection utils
- server/app/simulate.py    Sample provider and WebSocket client
- server/app/schemas.py     Pydantic models
- server/app/samples/       Place sample images here (jpg/png). Empty by default
- server/Dockerfile         Container build
- server/requirements.txt   Python deps
- server/start.sh           Uvicorn startup
- docker-compose.yml        Compose stack

Local Setup (venv)
1) Create venv and install:
   - python -m venv .venv
   - source .venv/bin/activate  (Windows: .venv\Scripts\activate)
   - pip install -r server/requirements.txt

2) (Optional) Download a YOLO model, default yolov8n.pt works out-of-the-box when ultralytics downloads it at first run.

3) Place a few images in server/app/samples/ for streaming demo.

4) Run:
   - uvicorn server.app.main:app --reload --host 0.0.0.0 --port 8000

5) Test:
   - Health: curl http://localhost:8000/api/health
   - Detect: curl -F "file=@path/to/image.jpg" http://localhost:8000/api/detect
   - Frame:  curl -v http://localhost:8000/api/stream-frame --output frame.jpg
   - WS (Python client): python server/app/simulate.py

Docker Compose
1) Place sample images into server/app/samples/ (optional).
2) Build and run:
   - docker compose up --build
3) Backend available at http://localhost:8000
4) Optional frontend service:
   - See docker-compose.yml and uncomment the frontend section to run the repo frontend at http://localhost:5173 using VITE_API_URL=http://localhost:8000.

GPU Notes
- This backend runs on CPU by default. If you have a GPU with proper CUDA drivers and matching PyTorch build, ultralytics will select it automatically (model.to('cuda')). For containerized GPU, consider using NVIDIA Container Toolkit and a CUDA-enabled base image, and install appropriate torch/ultralytics versions.

CORS
- Allowed origins (dev): http://localhost:5173, http://localhost:3000. Adjust in server/app/main.py if needed.

API Shapes
- POST /api/detect returns:
  {"detections":[{"label":"person","confidence":0.89,"bbox":[x1,y1,x2,y2]}, ...]}
- WS /ws/stream sends:
  {"frame":"<base64-jpeg>","detections":{"detections":[...]}}
  This shape is friendly for typical JS fetch and WebSocket usage.

Troubleshooting
- OpenCV errors in container: ensure system libs are present (Dockerfile installs libgl1, libglib2.0-0).
- First run may download yolov8n.pt – ensure the container has internet access or mount the weights to /root/.cache/ultralytics.
- If you see slow detection on CPU, reduce image resolution or inference rate.
