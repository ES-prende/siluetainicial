"""
SILUETA Backend — FastAPI v0.1.0
ML processing: body scanning, clothing detection, AI recommendations
All 9 innovations integrated
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import body_scanning, clothing_detection, recommendations, innovations

app = FastAPI(
    title="SILUETA API",
    description="AI-powered virtual wardrobe — Your Shape, Your Style",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS ────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://silueta.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── ROUTERS ─────────────────────────────────────────────────────────────────
app.include_router(body_scanning.router)       # Week 2
app.include_router(clothing_detection.router)  # Week 3
app.include_router(recommendations.router)     # Week 4
app.include_router(innovations.router)         # Innovations 2–10

# ─── HEALTH ──────────────────────────────────────────────────────────────────
@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "version": "0.1.0",
        "service": "SILUETA Backend",
        "innovations": [
            "2-neuromarketing", "3-body-evolution", "4-metaverse",
            "5-sustainability", "6-calendar-prediction", "7-tailor-connect",
            "8-price-tracker", "9-household", "10-body-inclusivity",
        ],
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
