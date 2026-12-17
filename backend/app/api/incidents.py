
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.database.database import get_db
from backend.app.models.incident import Incident
from backend.app.schemas.incident import (
    IncidentCreate,
    IncidentResponse,
    IncidentResolution
)
from backend.app.memory.hindsight_connection import (
    get_hindsight_client,
    HINDSIGHT_BANK_ID
)

router = APIRouter(
    prefix="/api/incidents",
    tags=["Incident Management"]
)


@router.post("/", response_model=IncidentResponse, status_code=201)
def create_incident(
    incident_data: IncidentCreate,
    db: Session = Depends(get_db)
):
    incident = Incident(**incident_data.model_dump())

    db.add(incident)
    db.commit()
    db.refresh(incident)

    # Automatically retain incident information in Hindsight
    try:
        client = get_hindsight_client()

        try:
            client.retain(
                bank_id=HINDSIGHT_BANK_ID,
                content=(
                    f"Incident ID: {incident.id}. "
                    f"Title: {incident.title}. "
                    f"Service: {incident.service}. "
                    f"Description: {incident.description}. "
                    f"Severity: {incident.severity}. "
                    f"Status: {incident.status}. "
                    "This incident has not yet been verified as resolved."
                ),
                context="RecallOps AI incident management"
            )
        finally:
            client.close()

    except Exception as error:
        print(f"Hindsight memory storage failed: {error}")

    return incident


@router.get("/", response_model=list[IncidentResponse])
def get_incidents(db: Session = Depends(get_db)):
    return db.query(Incident).order_by(Incident.id.desc()).all()


@router.get("/{incident_id}", response_model=IncidentResponse)
def get_incident(incident_id: int, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(
        Incident.id == incident_id
    ).first()

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    return incident


@router.patch("/{incident_id}/resolve", response_model=IncidentResponse)
def resolve_incident(
    incident_id: int,
    resolution_data: IncidentResolution,
    db: Session = Depends(get_db)
):
    incident = db.query(Incident).filter(
        Incident.id == incident_id
    ).first()

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    incident.status = "resolved"
    db.commit()
    db.refresh(incident)

    # Store the operator-reported resolution in Hindsight
    try:
        client = get_hindsight_client()

        try:
            client.retain(
                bank_id=HINDSIGHT_BANK_ID,
                content=(
                    f"Incident ID: {incident.id}. "
                    f"Title: {incident.title}. "
                    f"Service: {incident.service}. "
                    f"Status: resolved. "
                    f"Operator-reported resolution: "
                    f"{resolution_data.resolution}. "
                    "This resolution is operator-reported "
                    "and has not been independently validated."
                ),
                context="RecallOps AI incident resolution learning"
            )
        finally:
            client.close()

    except Exception as error:
        print(f"Hindsight resolution storage failed: {error}")

    return incident
