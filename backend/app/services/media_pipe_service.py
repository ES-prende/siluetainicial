"""
MediaPipe Pose Estimation Service
Converts body photos to 3D measurements and SMPL parameters
"""

import mediapipe as mp
import numpy as np
from typing import Dict, Optional
import logging

logger = logging.getLogger(__name__)

class MediaPipeService:
    def __init__(self):
        self.mp_pose = mp.solutions.pose
        self.pose = self.mp_pose.Pose(
            static_image_mode=True,
            model_complexity=2,
            smooth_landmarks=True
        )
        # Standard body measurements (cm)
        self.avg_height = 170
        self.landmark_names = [
            'nose', 'l_eye_inner', 'l_eye', 'l_eye_outer', 'r_eye_inner', 'r_eye', 'r_eye_outer',
            'l_ear', 'r_ear', 'mouth_left', 'mouth_right', 'l_shoulder', 'r_shoulder',
            'l_elbow', 'r_elbow', 'l_wrist', 'r_wrist', 'l_pinky', 'r_pinky',
            'l_index', 'r_index', 'l_thumb', 'r_thumb', 'l_hip', 'r_hip',
            'l_knee', 'r_knee', 'l_ankle', 'r_ankle', 'l_heel', 'r_heel',
            'l_foot_index', 'r_foot_index'
        ]

    async def process_image(self, image_data: np.ndarray) -> Dict:
        """
        Process body scan image → extract measurements
        
        Args:
            image_data: numpy array of image (H, W, 3)
            
        Returns:
            Dict with measurements, confidence, quality
        """
        try:
            results = self.pose.process(image_data)
            
            if not results.pose_landmarks:
                return {
                    "success": False,
                    "error": "No body detected",
                    "confidence_score": 0.0
                }
            
            # Extract landmarks
            landmarks = results.pose_landmarks.landmark
            landmarks_array = np.array([
                [lm.x, lm.y, lm.z, lm.visibility] for lm in landmarks
            ])
            
            # Calculate measurements
            measurements = self._calculate_measurements(landmarks_array)
            confidence = float(np.mean([lm.visibility for lm in landmarks]))
            quality = self._assess_quality(landmarks_array, confidence)
            
            return {
                "success": True,
                "measurements": measurements,
                "confidence_score": confidence,
                "scan_quality": quality,
                "landmarks": landmarks_array.tolist()
            }
            
        except Exception as e:
            logger.error(f"MediaPipe processing error: {e}")
            return {
                "success": False,
                "error": str(e),
                "confidence_score": 0.0
            }
    
    def _calculate_measurements(self, landmarks: np.ndarray) -> Dict:
        """Calculate body measurements from landmarks"""
        # Landmark indices
        SHOULDER_L, SHOULDER_R = 11, 12
        HIP_L, HIP_R = 23, 24
        ANKLE_L, ANKLE_R = 27, 28
        WRIST_L, WRIST_R = 15, 16
        ELBOW_L, ELBOW_R = 13, 14
        
        # Estimate height (ankle to head)
        height_px = np.linalg.norm(landmarks[0, :2] - landmarks[ANKLE_L, :2])
        height_cm = self.avg_height  # Normalized for now
        
        # Shoulder width
        shoulder_width = np.linalg.norm(
            landmarks[SHOULDER_L, :2] - landmarks[SHOULDER_R, :2]
        ) * height_cm / height_px if height_px > 0 else self.avg_height * 0.35
        
        # Chest (approximate from shoulders)
        chest = shoulder_width * 1.1  # Rough estimate
        
        # Waist (hip width * factor)
        hip_width = np.linalg.norm(
            landmarks[HIP_L, :2] - landmarks[HIP_R, :2]
        ) * height_cm / height_px if height_px > 0 else self.avg_height * 0.25
        waist = hip_width * 0.8
        
        # Hips
        hips = hip_width
        
        # Arm length
        arm_length = np.linalg.norm(
            landmarks[WRIST_L, :2] - landmarks[SHOULDER_L, :2]
        ) * height_cm / height_px if height_px > 0 else self.avg_height * 0.4
        
        # Inseam (hip to ankle)
        inseam = np.linalg.norm(
            landmarks[HIP_L, :2] - landmarks[ANKLE_L, :2]
        ) * height_cm / height_px if height_px > 0 else self.avg_height * 0.45
        
        return {
            "height": float(height_cm),
            "chest": float(chest),
            "waist": float(waist),
            "hips": float(hips),
            "shoulder_width": float(shoulder_width),
            "arm_length": float(arm_length),
            "inseam": float(inseam)
        }
    
    def _assess_quality(self, landmarks: np.ndarray, confidence: float) -> str:
        """Assess scan quality"""
        if confidence < 0.5:
            return "poor"
        elif confidence < 0.75:
            return "fair"
        elif confidence < 0.9:
            return "good"
        else:
            return "excellent"

# Global instance
media_pipe_service = MediaPipeService()
