
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict

from backend.app.agents.risk_agent import analyze_risk

router = APIRouter(
    prefix="/api/risk",
    tags=["Predictive Risk Analysis"]
)


class RiskAnalysisRequest(BaseModel):
    service: str
    metrics: Dict[str, float]


@router.post("/analyze")
def analyze_service_risk(request: RiskAnalysisRequest):

    try:
        result = analyze_risk(
            request.service,
            request.metrics
        )

        return {
            "status": "success",
            "analysis": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
