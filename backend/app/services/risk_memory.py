
from backend.app.memory.hindsight_connection import (
    get_hindsight_client,
    HINDSIGHT_BANK_ID
)


def retrieve_risk_memories(service, risk_reasons):
    """
    Retrieve historical incidents related to predicted risks.
    """

    if not risk_reasons:
        return []

    hindsight = get_hindsight_client()

    try:
        query = (
            f"Historical incidents, root causes and resolutions "
            f"related to {service}. "
            f"Current warning signals: {', '.join(risk_reasons)}. "
            f"Find similar incidents and previous remediation experiences."
        )

        result = hindsight.recall(
            bank_id=HINDSIGHT_BANK_ID,
            query=query
        )

        memories = [
            memory.text for memory in result.results
        ]

        return memories

    finally:
        hindsight.close()
