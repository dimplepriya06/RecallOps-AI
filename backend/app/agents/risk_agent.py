
import os
from dotenv import load_dotenv
from groq import Groq

from backend.app.services.predictor import calculate_risk
from backend.app.services.risk_memory import retrieve_risk_memories

load_dotenv()


def analyze_risk(service, metrics):
    """
    Analyze infrastructure risk using:
    1. Predictive risk scoring
    2. Hindsight historical memories
    3. Groq AI analysis
    """

    # STEP 1: Calculate current risk
    risk = calculate_risk(metrics)

    # STEP 2: Retrieve historical memories
    memories = retrieve_risk_memories(
        service,
        risk["reasons"]
    )

    historical_context = "\n".join(
        f"- {memory}" for memory in memories[:15]
    )

    if not historical_context:
        historical_context = "No relevant historical memories found."

    # STEP 3: Check Groq API key
    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise RuntimeError("GROQ_API_KEY is missing from .env.")

    client = Groq(api_key=api_key)

    # STEP 4: Ask AI to analyze the risk
    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        temperature=0.3,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are RecallOps AI, an infrastructure risk "
                    "analysis assistant. Analyze current simulated "
                    "metrics alongside historical Hindsight memories. "
                    "Clearly distinguish current observations from "
                    "historical events. Do not claim that a predicted "
                    "risk is an active incident. Do not treat historical "
                    "operator-reported resolutions as independently "
                    "verified. Recommend safe diagnostic steps only. "
                    "Never execute remediation actions."
                )
            },
            {
                "role": "user",
                "content": f"""
SERVICE: {service}

CURRENT SIMULATED METRICS:
{metrics}

CALCULATED RISK:
Risk Score: {risk['risk_score']}/100
Risk Level: {risk['risk_level']}
Risk Reasons: {risk['reasons']}

RECALLED HISTORICAL MEMORIES:
{historical_context}

Prepare a predictive risk analysis with these sections:

1. Current Risk Summary
2. Warning Signals
3. Relevant Historical Experiences
4. Possible Failure Scenario
5. Recommended Preventive Checks
6. Confidence and Uncertainties

Do not claim a failure has occurred unless current evidence
actually establishes it. Clearly label historical reports.
"""
            }
        ]
    )

    # STEP 5: Return complete analysis
    return {
        "service": service,
        "risk_assessment": risk,
        "historical_memories_used": len(memories),
        "historical_memories": memories,
        "ai_risk_analysis": response.choices[0].message.content
    }
