"""
server/app/schemas.py
"""
from typing import List
from pydantic import BaseModel


class Detection(BaseModel):
    label: str
    confidence: float
    bbox: List[float]  # [x1,y1,x2,y2]


class DetectionResponse(BaseModel):
    detections: List[Detection]


