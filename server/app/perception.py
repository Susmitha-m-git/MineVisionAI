"""
server/app/perception.py
"""
import io
from typing import List, Dict, Any

from PIL import Image

try:
    from ultralytics import YOLO
except Exception:
    YOLO = None


def load_model(weights_path: str = "yolov8n.pt"):
    if YOLO is None:
        raise RuntimeError(
            "ultralytics not installed. Ensure 'ultralytics' is listed in requirements.txt"
        )
    model = YOLO(weights_path)
    return model


def detect_image_bytes(model, img_bytes: bytes) -> List[Dict[str, Any]]:
    """
    Runs model inference on image bytes and returns JSON-friendly detections:
    [{label, confidence, bbox:[x1,y1,x2,y2]}, ...]
    """
    img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    results = model.predict(img, verbose=False)
    detections: List[Dict[str, Any]] = []

    if not results:
        return detections

    res = results[0]
    names = res.names if hasattr(res, "names") else {}
    boxes = getattr(res, "boxes", None)
    if boxes is None:
        return detections

    xyxy = getattr(boxes, "xyxy", None)
    conf = getattr(boxes, "conf", None)
    cls = getattr(boxes, "cls", None)

    if xyxy is None or conf is None or cls is None:
        return detections

    xyxy_np = xyxy.cpu().numpy()
    conf_np = conf.cpu().numpy()
    cls_np = cls.cpu().numpy()

    for i in range(len(xyxy_np)):
        x1, y1, x2, y2 = [float(v) for v in xyxy_np[i].tolist()]
        c = float(conf_np[i])
        class_id = int(cls_np[i])
        label = names.get(class_id, str(class_id))
        detections.append(
            {
                "label": label,
                "confidence": round(c, 4),
                "bbox": [x1, y1, x2, y2],
            }
        )

    return detections


