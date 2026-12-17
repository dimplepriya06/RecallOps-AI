
from datetime import datetime, timezone


def calculate_risk(metrics):
    """
    Calculate infrastructure incident risk using simulated metrics.
    """

    cpu = metrics.get("cpu_percent", 0)
    memory = metrics.get("memory_percent", 0)
    db_connections = metrics.get("db_connection_percent", 0)
    query_latency = metrics.get("query_latency_ms", 0)

    risk_score = 0
    reasons = []

    # CPU utilization
    if cpu >= 90:
        risk_score += 25
        reasons.append("Critical CPU utilization")
    elif cpu >= 75:
        risk_score += 15
        reasons.append("Elevated CPU utilization")

    # Memory utilization
    if memory >= 90:
        risk_score += 25
        reasons.append("Critical memory utilization")
    elif memory >= 75:
        risk_score += 15
        reasons.append("Elevated memory utilization")

    # Database connection pool
    if db_connections >= 90:
        risk_score += 30
        reasons.append("Database connection pool near exhaustion")
    elif db_connections >= 75:
        risk_score += 20
        reasons.append("High database connection utilization")

    # Query latency
    if query_latency >= 1000:
        risk_score += 20
        reasons.append("Critical database query latency")
    elif query_latency >= 500:
        risk_score += 10
        reasons.append("Elevated database query latency")

    risk_score = min(risk_score, 100)

    if risk_score >= 70:
        risk_level = "high"
    elif risk_score >= 35:
        risk_level = "medium"
    else:
        risk_level = "low"

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "reasons": reasons,
        "metrics": metrics,
        "evaluated_at": datetime.now(timezone.utc).isoformat()
    }
