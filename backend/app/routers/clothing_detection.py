"""
Week 3 — Clothing Detection Router
Handles clothing photo upload → YOLOv8 detection → wardrobe categorization
"""
from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import Optional
import numpy as np
import cv2
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/upload", tags=["clothing"])


class ClothingDetectionResult(BaseModel):
    success: bool
    itemId: str
    photoUrl: str
    detectedCategory: str
    detectedType: Optional[str]
    detectedColor: Optional[str]
    detectedColorHex: Optional[str]
    season: Optional[str]
    aiConfidence: float
    sustainabilityScore: Optional[dict] = None  # Innovation 5


@router.post("/clothing", response_model=ClothingDetectionResult)
async def upload_clothing(
    file: UploadFile = File(...),
    userId: str = "mock_user",
):
    """
    Upload clothing photo → YOLOv8 detects item → auto-categorize
    Innovation 5 (Sustainability): auto-calculates CO2 score
    Innovation 10 (Inclusivity): no size bias in detection
    """
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image file")

        # MOCK: YOLOv8 detection (real in production)
        mock_result = ClothingDetectionResult(
            success=True,
            itemId=f"item_mock_{userId[:8]}",
            photoUrl=f"https://mock-s3.silueta.app/wardrobe/{userId}/item_001.jpg",
            detectedCategory="top",
            detectedType="blazer",
            detectedColor="black",
            detectedColorHex="#1a1a1a",
            season="all_season",
            aiConfidence=0.91,
            sustainabilityScore={       # Innovation 5
                "co2Kg": 12.4,
                "waterLiters": 3200,
                "materialGuess": "polyester_blend",
                "score": 42,
                "tip": "Polyester blend — consider natural alternatives next purchase",
            },
        )
        return mock_result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Clothing detection error: {e}")
        raise HTTPException(status_code=500, detail="Clothing detection failed")
