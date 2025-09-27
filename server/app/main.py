"""
server/app/main.py
"""
import asyncio
import base64
import io
import os
from typing import List

from fastapi import FastAPI, File, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from PIL import Image
import numpy as np

from .perception import load_model, detect_image_bytes
from .mineral_detection import analyze_mineral_composition
from .schemas import DetectionResponse
from .simulate import SampleProvider

API_PREFIX = "/api"

app = FastAPI(title="MineVision AI Backend", version="0.1.0")

# CORS
allowed_origins = [
    "http://localhost:5173",
    "http://localhost:3000",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model and samples
MODEL = load_model(os.getenv("YOLO_MODEL_PATH", "yolov8n.pt"))
SAMPLES_DIR = os.path.join(os.path.dirname(__file__), "samples")
sample_provider = SampleProvider(SAMPLES_DIR)


@app.get(f"{API_PREFIX}/health")
async def health():
    return {"status": "ok"}


@app.post(f"{API_PREFIX}/detect")
async def detect(file: UploadFile = File(...)):
    img_bytes = await file.read()
    
    try:
        # Use OpenCV-based mineral detection
        mineral_analysis = analyze_mineral_composition(img_bytes)
        
        # Format response for frontend
        formatted_detections = []
        for detection in mineral_analysis["detections"]:
            formatted_detections.append({
                "label": detection["mineral"],
                "confidence": detection["confidence"] / 100,
                "percentage": detection["percentage"],
                "weight": detection["estimated_weight"],
                "bbox": [50, 50, 200, 150]  # Mock bbox for display
            })
        
        return {
            "detections": formatted_detections,
            "composition": mineral_analysis["composition"],
            "estimated_value": mineral_analysis["estimated_value"],
            "analysis_method": mineral_analysis["analysis_method"],
            "confidence_score": mineral_analysis["confidence_score"]
        }
    except Exception as e:
        return {
            "error": str(e),
            "detections": [],
            "composition": {"minerals": 0, "rock": 100},
            "estimated_value": 0
        }


@app.get(f"{API_PREFIX}/stream-frame")
async def stream_frame():
    """
    Returns a single simulated JPEG frame (image/jpeg).
    """
    img_bytes = await sample_provider.get_next_image_bytes()
    if img_bytes is None:
        img_bytes = _generate_placeholder_image_bytes()
    return Response(content=img_bytes, media_type="image/jpeg")


@app.websocket("/ws/stream")
async def ws_stream(websocket: WebSocket):
    """
    Bidirectional websocket. Server streams:
    {
      "frame": "<base64-jpeg>",
      "detections": { "detections": [ {label, confidence, bbox:[x1,y1,x2,y2]}, ... ] }
    }
    """
    await websocket.accept()
    try:
      	while True:
            # Optional receive (ignored)
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=0.001)
            except asyncio.TimeoutError:
                pass
            except Exception:
                pass

            img_bytes = await sample_provider.get_next_image_bytes()
            if img_bytes is None:
                img_bytes = _generate_placeholder_image_bytes()

            detections = detect_image_bytes(MODEL, img_bytes)
            frame_b64 = base64.b64encode(img_bytes).decode("utf-8")
            message = {
                "frame": frame_b64,
                "detections": {"detections": detections},
            }
            await websocket.send_json(message)

            # ~4-5 FPS
            await asyncio.sleep(0.22)
    except WebSocketDisconnect:
        return
    except Exception:
        try:
            await websocket.close()
        except Exception:
            pass


def _generate_placeholder_image_bytes(text: str = "No samples/ found") -> bytes:
    img = Image.new("RGB", (640, 360), color=(20, 20, 20))
    arr = np.array(img).astype(np.uint8)
    noise = np.random.randint(0, 30, size=arr.shape, dtype=np.uint8)
    arr = np.clip(arr + noise, 0, 255)
    img = Image.fromarray(arr, mode="RGB")
    return _encode_jpeg(img)


def _encode_jpeg(img: Image.Image, quality: int = 85) -> bytes:
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=quality)
    return buf.getvalue()


