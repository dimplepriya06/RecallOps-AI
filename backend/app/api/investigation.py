
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.database.database import get_db
from backend.app.models.incident import Incident
from backend.app.agents.incident_agent import investigate_incident

router = APIRouter(
    prefix="/api/investigations",
    tags=["AI Incident Investigation"]
)


@router.post("/{incident_id}")
def investigate(
    incident_id: int,
    db: Session = Depends(get_db)
):
    # Retrieve the incident being investigated.
    incident = db.query(Incident).filter(
        Incident.id == incident_id
    ).first()

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    incident_data = {
        "id": incident.id,
        "title": incident.title,
        "service": incident.service,
        "description": incident.description,
        "severity": incident.severity,
        "status": incident.status
    }

    # Retrieve ALL current incident records from SQLite.
    # These statuses are more authoritative than old Hindsight snapshots.
    all_incidents = db.query(Incident).order_by(
        Incident.id.desc()
    ).all()

    current_incident_records = [
        {
            "id": item.id,
            "title": item.title,
            "service": item.service,
            "severity": item.severity,
            "status": item.status
        }
        for item in all_incidents
    ]

    try:
        result = investigate_incident(
            incident_data,
            current_incidents=current_incident_records
        )

        return {
            "status": "success",
            "investigation": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
