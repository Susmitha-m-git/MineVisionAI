"""
server/app/mineral_detection.py
OpenCV-based mineral detection for iron, copper, and gold
"""
import cv2
import numpy as np
from typing import List, Dict, Any
from PIL import Image
import io


def detect_minerals_opencv(img_bytes: bytes) -> List[Dict[str, Any]]:
    """
    Detect minerals using OpenCV color analysis and contour detection
    Returns mineral percentages for iron, copper, and gold
    """
    # Convert bytes to OpenCV image
    img_array = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
    
    if img is None:
        return []
    
    # Convert to HSV for better color detection
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    
    detections = []
    
    # Iron detection (dark gray/black regions)
    iron_lower = np.array([0, 0, 0])
    iron_upper = np.array([180, 255, 80])
    iron_mask = cv2.inRange(hsv, iron_lower, iron_upper)
    iron_percentage = calculate_mineral_percentage(iron_mask, img.shape)
    
    if iron_percentage > 5:  # Threshold for detection
        detections.append({
            "mineral": "Iron",
            "percentage": iron_percentage,
            "confidence": min(95, iron_percentage * 1.2),
            "color_range": "Dark gray/black",
            "estimated_weight": iron_percentage * 0.15  # kg per percentage
        })
    
    # Copper detection (reddish-brown regions)
    copper_lower = np.array([5, 50, 50])
    copper_upper = np.array([15, 255, 255])
    copper_mask = cv2.inRange(hsv, copper_lower, copper_upper)
    copper_percentage = calculate_mineral_percentage(copper_mask, img.shape)
    
    if copper_percentage > 3:
        detections.append({
            "mineral": "Copper",
            "percentage": copper_percentage,
            "confidence": min(90, copper_percentage * 1.5),
            "color_range": "Reddish-brown",
            "estimated_weight": copper_percentage * 0.08
        })
    
    # Gold detection (yellowish regions)
    gold_lower = np.array([20, 100, 100])
    gold_upper = np.array([30, 255, 255])
    gold_mask = cv2.inRange(hsv, gold_lower, gold_upper)
    gold_percentage = calculate_mineral_percentage(gold_mask, img.shape)
    
    if gold_percentage > 1:
        detections.append({
            "mineral": "Gold",
            "percentage": gold_percentage,
            "confidence": min(98, gold_percentage * 2.0),
            "color_range": "Yellowish",
            "estimated_weight": gold_percentage * 0.02
        })
    
    # Additional mineral detection based on texture and color
    detections.extend(detect_additional_minerals(hsv, img.shape))
    
    return detections


def calculate_mineral_percentage(mask: np.ndarray, img_shape: tuple) -> float:
    """Calculate percentage of image covered by mineral"""
    total_pixels = img_shape[0] * img_shape[1]
    mineral_pixels = cv2.countNonZero(mask)
    return (mineral_pixels / total_pixels) * 100


def detect_additional_minerals(hsv: np.ndarray, img_shape: tuple) -> List[Dict[str, Any]]:
    """Detect additional minerals based on color analysis"""
    additional = []
    
    # Silver detection (light gray regions)
    silver_lower = np.array([0, 0, 150])
    silver_upper = np.array([180, 30, 255])
    silver_mask = cv2.inRange(hsv, silver_lower, silver_upper)
    silver_percentage = calculate_mineral_percentage(silver_mask, img_shape)
    
    if silver_percentage > 2:
        additional.append({
            "mineral": "Silver",
            "percentage": silver_percentage,
            "confidence": min(85, silver_percentage * 1.3),
            "color_range": "Light gray/metallic",
            "estimated_weight": silver_percentage * 0.05
        })
    
    return additional


def analyze_mineral_composition(img_bytes: bytes) -> Dict[str, Any]:
    """
    Comprehensive mineral analysis with composition breakdown
    """
    detections = detect_minerals_opencv(img_bytes)
    
    # Calculate total composition
    total_percentage = sum(d["percentage"] for d in detections)
    rock_percentage = max(0, 100 - total_percentage)
    
    # Estimate total value based on mineral content
    mineral_values = {
        "Gold": 65000,  # $ per kg
        "Silver": 800,
        "Copper": 9,
        "Iron": 0.15
    }
    
    total_value = sum(
        d["estimated_weight"] * mineral_values.get(d["mineral"], 0)
        for d in detections
    )
    
    return {
        "detections": detections,
        "composition": {
            "minerals": total_percentage,
            "rock": rock_percentage
        },
        "estimated_value": total_value,
        "analysis_method": "OpenCV Color Analysis",
        "confidence_score": np.mean([d["confidence"] for d in detections]) if detections else 0
    }