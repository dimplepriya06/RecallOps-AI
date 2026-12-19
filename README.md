# RecallOps AI 🚀
### AI-Powered Incident Response and Predictive Root Cause Intelligence Platform

**Turning historical incident experiences into actionable investigation context.**

RecallOps AI is an AI-powered incident intelligence platform designed to make software incident investigation more context-aware and efficient.

It combines AI-assisted incident investigation, Hindsight-based historical memory retrieval, centralized incident management, and predictive risk analysis in one unified web application.

Instead of treating every incident as an isolated problem, RecallOps AI retrieves relevant historical experiences and uses them to support the investigation of new incidents.

> **Our Vision:** Every resolved incident should become a useful learning experience for the next investigation.

---

## 🌟 Key Features

### 1. Centralized Incident Management
- Create, view, and manage software incidents.
- Track incident severity and status.
- Maintain structured incident information.
- Manage incident resolution records.

### 2. AI-Powered Incident Investigation
- Generate structured AI investigation reports.
- Analyze current incident information.
- Retrieve relevant historical experiences.
- Present potential root cause hypotheses.
- Provide recommended troubleshooting directions.

### 3. Hindsight-Based Historical Memory
- Retain previously recorded incident experiences.
- Retrieve relevant historical resolutions.
- Reuse previous troubleshooting knowledge during new investigations.
- Support memory-augmented AI workflows.

### 4. Historical Context and Current Status Verification
- Compare historical incident information with current database records.
- Distinguish older status information from the latest incident state.
- Reduce confusion caused by outdated historical records.

### 5. Predictive Risk Analysis
- Analyze CPU utilization.
- Evaluate memory utilization.
- Examine database connection utilization.
- Assess query latency.
- Generate heuristic risk assessments with AI-assisted explanations.

**Note:** The current prototype uses supplied or simulated metrics and heuristic risk-scoring logic. It does not yet use a trained machine-learning prediction model or live infrastructure monitoring.

### 6. Service Map and Operational Dashboard
- View an operational overview.
- Explore an illustrative service environment.
- Access incident management, investigation, memory, and risk analysis features.

---

## 🏗️ System Architecture

RecallOps AI follows a modular frontend-backend architecture.

```text
                  ┌──────────────────────────┐
                  │       USER               │
                  └────────────┬─────────────┘
                               │
                  ┌────────────▼─────────────┐
                  │      REACT FRONTEND      │
                  │                          │
                  │ Incident Management      │
                  │ AI Investigation         │
                  │ Historical Memory        │
                  │ Predictive Risk Analysis │
                  │ Service Map              │
                  └────────────┬─────────────┘
                               │
                         API Requests
                               │
                  ┌────────────▼─────────────┐
                  │      FASTAPI BACKEND     │
                  │                          │
                  │ Incident APIs            │
                  │ Investigation Logic      │
                  │ Risk Analysis            │
                  │ Memory Integration       │
                  └──────┬───────────┬───────┘
                         │           │
              ┌──────────▼───┐   ┌───▼────────────┐
              │   SQLITE     │   │   HINDSIGHT    │
              │              │   │                │
              │ Current      │   │ Historical     │
              │ Incident     │   │ Experiences    │
              │ Records      │   │ and Retrieval  │
              └──────────────┘   └────────────────┘
                         │
                  ┌──────▼───────────┐
                  │   GROQ AI        │
                  │                  │
                  │ AI-Generated     │
                  │ Investigation    │
                  │ Reports          │
                  └──────────────────┘
```

---

## 🔄 How It Works

1. **Incident Creation:** A user creates an incident with its title, affected service, severity, and description.
2. **Database Storage:** The backend validates and stores the incident in SQLite.
3. **Investigation:** The user initiates an AI investigation.
4. **Memory Retrieval:** Hindsight retrieves relevant historical incident experiences.
5. **Context Validation:** Current SQLite records help distinguish historical information from the latest incident status.
6. **AI Analysis:** Groq generates a structured investigation report using the available incident context.
7. **Resolution and Retention:** Once an incident is resolved, its recorded experience can be retained for future investigations.

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| AI Integration | Groq |
| Historical Memory | Hindsight |
| Charts | Recharts |
| Icons | Lucide React |

---

## 📂 Project Structure

```text
RecallOps-AI/
│
├── backend/
│   └── app/
│       ├── agents/
│       │   ├── incident_agent.py
│       │   └── risk_agent.py
│       │
│       ├── api/
│       │   ├── incidents.py
│       │   ├── investigation.py
│       │   ├── memory.py
│       │   └── risk.py
│       │
│       ├── database/
│       │   └── database.py
│       │
│       ├── memory/
│       │   └── hindsight_connection.py
│       │
│       ├── models/
│       ├── schemas/
│       ├── services/
│       └── main.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── incident_runbook.md
├── ARTICLE.md
├── README.md
└── .gitignore
```

---

## ⚙️ Getting Started

### Prerequisites

Make sure the following are installed:

- Python
- Node.js and npm
- Git
- Access credentials for the external Groq and Hindsight services used by the backend.

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd RecallOps-AI
```

### 2. Start the Backend

Open a terminal in the project root:

```bash
cd backend
```

Create and activate a Python virtual environment:

**Windows PowerShell:**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install the Python dependencies required by the backend and configure the environment variables expected by the application.

Start the FastAPI application:

```bash
uvicorn app.main:app --reload
```

The API documentation is available at:

```text
http://127.0.0.1:8000/docs
```

### 3. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed in the terminal.

**Configuration note:** Configure your Groq and Hindsight credentials using the environment variable names expected by the backend source code. Never commit actual API keys or secret credentials to GitHub.

---

## 🧪 Testing and Validation

The project includes implementation and testing work covering:

- Incident creation and retrieval.
- Incident resolution status updates.
- Historical memory retention and retrieval.
- AI investigation report generation.
- Operational metric analysis.
- Frontend rendering of investigation and risk reports.
- Frontend production build.
- Backend Python syntax checks.

Further integration, security, load, and production-environment testing is required before real-world deployment.

---

## 🚀 Future Enhancements

Potential improvements include:

- Integration with live infrastructure monitoring platforms.
- Automated operational metric collection.
- Machine-learning-based risk prediction using historical incident data.
- Advanced semantic incident similarity detection.
- Monitoring and alerting platform integrations.
- Role-based access control.
- Advanced service dependency discovery.
- Human-approved automated remediation workflows.
- Production deployment and scalability improvements.

---

## 💡 Why RecallOps AI?

Traditional incident management helps teams record and track failures.

RecallOps AI explores an additional capability: **using previously recorded incident experiences to support future investigations.**

By connecting current incident information with historical operational knowledge, the platform demonstrates how AI and memory retrieval can contribute to more context-aware incident response.

---

## 📖 Detailed Project Article

For a detailed explanation of the problem, architecture, implementation, technology choices, challenges, and future scope, see:

**[Read the Complete RecallOps AI Article](ARTICLE.md)**

---

## 👩‍💻 Project Information

**Project:** RecallOps AI

**Category:** Artificial Intelligence | AI Agents | Incident Management | Full-Stack Development

**Development Focus:** AI-powered incident investigation and historical knowledge reuse.

**Built With:** React, TypeScript, Python, FastAPI, SQLite, Groq, and Hindsight.

---

### A Final Thought

*An intelligent incident response system should not only understand what is happening now. It should also make meaningful connections with what has happened before.*

**RecallOps AI — Remember the Past. Investigate Smarter.**

#ArtificialIntelligence #AIAgents #IncidentManagement #SoftwareEngineering
