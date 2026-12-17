from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from backend.app.memory.hindsight_connection import (
    get_hindsight_client,
    HINDSIGHT_BANK_ID
)

router = APIRouter(
    prefix="/api/memory",
    tags=["Hindsight Memory"]
)


class MemoryRequest(BaseModel):
    content: str


class RecallRequest(BaseModel):
    query: str


@router.post("/retain")
def retain_memory(data: MemoryRequest):
    client = get_hindsight_client()

    try:
        result = client.retain(
            bank_id=HINDSIGHT_BANK_ID,
            content=data.content,
            context="RecallOps AI incident management"
        )

        return {
            "status": "success",
            "message": "Incident memory stored successfully."
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        client.close()


@router.post("/recall")
def recall_memory(data: RecallRequest):
    client = get_hindsight_client()

    try:
        result = client.recall(
            bank_id=HINDSIGHT_BANK_ID,
            query=data.query
        )

        memories = [
            memory.text for memory in result.results
        ]

        return {
            "status": "success",
            "query": data.query,
            "memories_found": len(memories),
            "memories": memories
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        client.close()
