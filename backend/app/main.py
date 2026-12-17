
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timezone

from backend.app.database.database import engine, Base
from backend.app.models.incident import Incident

# Import API routers
from backend.app.api.incidents import router as incident_router
from backend.app.api.memory import router as memory_router
from backend.app.api.investigation import router as investigation_router
from backend.app.api.risk import router as risk_router


# Initialize database tables
Base.metadata.create_all(bind=engine)


# Initialize FastAPI application
app = FastAPI(
    title="RecallOps AI",
    description=(
        "Self-Learning AI Incident Response and "
        "Predictive Root Cause Intelligence Platform"
    ),
    version="1.0.0"
)


# Enable communication between React and FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register all API routers
app.include_router(incident_router)
app.include_router(memory_router)
app.include_router(investigation_router)
app.include_router(risk_router)


# Root endpoint
@app.get("/")
async def root():
    return {
        "project": "RecallOps AI",
        "message": "AI Incident Response Platform is running!",
        "status": "online",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


# Health check endpoint
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "backend": "operational",
        "service": "RecallOps AI"
    }


# Dashboard endpoint
@app.get("/api/dashboard")
async def dashboard():
    return {
        "total_incidents": 0,
        "active_incidents": 0,
        "resolved_incidents": 0,
        "predicted_risks": 0,
        "memory_status": "not_connected"
    }
