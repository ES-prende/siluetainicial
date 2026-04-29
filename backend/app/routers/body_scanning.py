"""
Week 2 — Body Scanning Router
Handles body photo upload → MediaPipe → SMPL → 3D avatar
Innovation 3 (Body Evolution) + Innovation 10 (Inclusivity) baked in
"""
from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import Optional
import numpy as np
import cv2
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/upload", tags=["body-scanning"])


class BodyScanResult(BaseModel):
    success: bool
    userId: str
    avatarMeshUrl: Optional[str]
    measurements: Optional[dict]
    scanQuality: Optional[str]
    confidenceScore: float
    evolutionDelta: Optional[dict] = None  # Innovation 3: compare to last scan


class MeasurementUpdate(BaseModel):
    height: Optional[float]
    chest: Optional[float]
    waist: Optional[float]
    hips: Optional[float]
    shoulderWidth: Optional[float]


@router.post("/body-scan", response_model=BodyScanResult)
async def upload_body_scan(
    file: UploadFile = File(...),
    userId: str = "mock_user",
):
    """
    Upload body photo → MediaPipe pose estimation → SMPL 3D avatar
    
    Innovation 3 (Body Evolution): Compares new scan to previous ones
    Innovation 10 (Inclusivity): No normative bias in measurement labels
    """
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image file")

        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

        # MOCK: MediaPipe + SMPL processing (real in production)
        mock_measurements = {
            "height": 170.0,
            "chest": 90.0,
            "waist": 75.0,
            "hips": 95.0,
            "shoulderWidth": 42.0,
            "armLength": 60.0,
            "inseam": 78.0,
        }

        # Innovation 3: Body Evolution delta (mock)
        evolution_delta = {
            "message": "First scan — no previous data to compare",
            "weightChange": None,
            "fitAlerts": [],
        }

        # Mock avatar mesh URL (real: generate SMPL GLB and upload to S3)
        avatar_mesh_url = f"https://mock-s3.silueta.app/avatars/{userId}/avatar.glb"

        return BodyScanResult(
            success=True,
            userId=userId,
            avatarMeshUrl=avatar_mesh_url,
            measurements=mock_measurements,
            scanQuality="good",
            confidenceScore=0.87,
            evolutionDelta=evolution_delta,
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Body scan error: {e}")
        raise HTTPException(status_code=500, detail="Body scan processing failed")


@router.put("/body-measurements")
async def update_measurements(
    userId: str,
    update: MeasurementUpdate,
):
    """Manually update body measurements"""
    return {
        "success": True,
        "message": "Measurements updated",
        "userId": userId,
        "updated": update.model_dump(exclude_none=True),
    }


@router.get("/avatar/{user_id}")
async def get_avatar(user_id: str):
    """Retrieve user's latest 3D avatar"""
    return {
        "userId": user_id,
        "avatarMeshUrl": f"https://mock-s3.silueta.app/avatars/{user_id}/avatar.glb",
        "lastScanDate": "2025-04-29",
        "scanQuality": "good",
        "measurements": {
            "height": 170.0,
            "chest": 90.0,
            "waist": 75.0,
            "hips": 95.0,
        },
    }


@router.get("/body-timeline/{user_id}")
async def get_body_timeline(user_id: str):
    """
    Innovation 3: Body Evolution Timeline
    Returns history of body scans with delta comparisons
    """
    return {
        "userId": user_id,
        "scans": [
            {
                "date": "2025-01-15",
                "measurements": {"waist": 80.0, "chest": 92.0},
                "avatarMeshUrl": f"https://mock-s3.silueta.app/avatars/{user_id}/jan.glb",
            },
            {
                "date": "2025-04-29",
                "measurements": {"waist": 75.0, "chest": 90.0},
                "avatarMeshUrl": f"https://mock-s3.silueta.app/avatars/{user_id}/apr.glb",
                "delta": {
                    "waist": -5.0,
                    "message": "Waist reduced 5cm — great progress!",
                    "fitAlerts": ["Your skinny jeans now fit better"],
                },
            },
        ],
    }
