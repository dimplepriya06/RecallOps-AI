from backend.app.agents.incident_agent import investigate_incident

incident = {
    "id": 5,
    "title": "Payment API Timeout",
    "service": "Payment Service",
    "description": "Payment requests are timing out because database queries are taking too long.",
    "severity": "high"
}

print("\nStarting RecallOps AI investigation...\n")

result = investigate_incident(incident)

print("Memories used:", result["memories_used"])
print("\nHistorical memories:")
for memory in result["historical_memories"]:
    print("-", memory)

print("\nAI INVESTIGATION:")
print(result["ai_investigation"])
