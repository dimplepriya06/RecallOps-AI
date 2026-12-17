from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Literal

class IncidentCreate(BaseModel):
    title: str
    service: str
    description: str
    severity: Literal["critical", "high", "medium", "low"] = "medium"

class IncidentResponse(BaseModel):
    id: int
    title: str
    service: str
    description: str
    severity: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
class IncidentResolution(BaseModel):
    resolution: str