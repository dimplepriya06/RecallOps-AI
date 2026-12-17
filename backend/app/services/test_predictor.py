
from backend.app.services.predictor import calculate_risk

sample_metrics = {
    "cpu_percent": 65,
    "memory_percent": 70,
    "db_connection_percent": 92,
    "query_latency_ms": 1200
}

result = calculate_risk(sample_metrics)

print("\nRECALLOPS AI - PREDICTIVE RISK TEST")
print("-----------------------------------")
print("Risk Score:", result["risk_score"])
print("Risk Level:", result["risk_level"])
print("\nRisk Reasons:")

for reason in result["reasons"]:
    print("-", reason)

print("\nEvaluation Time:", result["evaluated_at"])
