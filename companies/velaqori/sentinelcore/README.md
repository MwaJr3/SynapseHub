# SentinelCore — Mini SIEM and Security Operations Platform

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 13 (Advanced)**

SentinelCore is a local Mini SIEM (FastAPI + SQLAlchemy + React) that ingests normalized security events with automatic secret redaction, evaluates both pattern rules and **configurable cross-source correlation rules** (`window_minutes`, `min_sources`) with normalized **confidence scoring** (`low`, `medium`, `high`), enforces a strict incident lifecycle (`new -> triaged -> contained -> resolved -> closed`), enforces RBAC (`admin`, `analyst`, `viewer`), records an administrative audit trail, and exports chronological incident timelines and CSV/JSON reports.

## 2. Real-World Security Problem
Isolated single-source alerts drown SOC teams in noise, while ad-hoc spreadsheet incident tracking lacks role enforcement, chronological reconstruction, and auditability.

## 3. Learning Objectives
- Correlate shared indicators (`source_ip`) across `>= min_sources` distinct telemetry sources within a configurable `window_minutes` window.
- Assign transparent alert confidence (`low`, `medium`, `high`) based on multi-condition or multi-source corroboration.
- Enforce server-side RBAC, workflow state transitions, resolution-note requirements, and secret redaction on ingested telemetry.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** Security event records, alert/incident workflow integrity, and administrative audit logs.
- **Trust boundary:** Authenticated HTTP cookie sessions (`sc_session`) and untrusted ingested event payloads.
- **Mitigations:** Server-side role checks on every route, automatic redaction of `password`/`token`/`api_key`/`Bearer` strings in `summary` and `raw_json`, `409` protection against deleting rules referenced by alerts, and scrypt password hashing.

## 5. Architecture Overview
```mermaid
flowchart LR
    UI["React 19 Frontend"] --> API["FastAPI routes.py"]
    API --> RE["rules.py (Pattern + Configurable Cross-Source Correlation + Confidence)"]
    API --> WF["workflow.py (State Machine)"]
    API --> DB[("SQLite / PostgreSQL")]
```

## 6. Feature List
- **Configurable Rule Engine:** Pattern rules (`category_match`, `summary_contains`) and correlation rules (`rule_type='correlation'`, `window_minutes`, `min_sources`) with alert deduplication.
- **Confidence Scoring:** Alerts carry `low`, `medium`, or `high` confidence (`>= 3` distinct corroborating sources -> `high`).
- **Chronological Incident Timelines:** `GET /api/incidents/{id}` and `/report.json` sort linked events chronologically.
- **RBAC & Audit Log:** `admin`, `analyst`, and read-only `viewer` roles with full mutation auditing.

## 7. Safety and Ethical Use Notes
- Bundled seed data (`app/seed.py`: 7 events, 4 rules, 1 triaged incident) is 100% synthetic and labelled simulated.
- Rule matches are **triage suggestions**, never proof of compromise.

## 8. Tech Stack
- **Backend:** Python 3.11+, FastAPI, SQLAlchemy 2, Pydantic 2, SQLite (PostgreSQL-ready).
- **Frontend:** React 19, TypeScript, Tailwind CSS 4, Vite.

## 9. Project Structure
```text
companies/velaqori/sentinelcore/
├── .env.example
├── backend/
│   ├── pyproject.toml
│   ├── requirements.txt
│   ├── app/ (config.py, database.py, main.py, models.py, routes.py, rules.py, security.py, seed.py, workflow.py)
│   └── tests/ (20 pytest tests)
└── frontend/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/sentinelcore/backend
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
See `.env.example`: `SENTINELCORE_DATA_DIR` (`data`), `DATABASE_URL` (`sqlite:///data/sentinelcore.db`), `SENTINELCORE_SKIP_SEED`.

## 12. Usage Examples
```bash
cd companies/velaqori/sentinelcore/backend
python3 -m app.seed
python3 -m uvicorn app.main:app --port 8006

cd ../frontend && npm install && npm run dev   # http://localhost:5179 -> :8006
```
Demo accounts (`demo-password-123`): `demo.admin@sentinelcore.example`, `demo.analyst@sentinelcore.example`, `demo.viewer@sentinelcore.example`.

## 13. Sample Inputs and Expected Outputs
```json
{
  "rule_name": "High-confidence 3-source correlation",
  "rule_type": "correlation",
  "confidence": "high",
  "status": "open",
  "note": "Rule match = triage suggestion for review; not proof of malicious activity."
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/sentinelcore/backend && python -m pytest tests/ -v --cov=app
cd ../frontend && npm test
```
20 backend tests (87% coverage) + 3 frontend tests covering RBAC, workflow state machine, configurable 3-source correlation, confidence levels, secret redaction, and chronological incident timelines.

## 15. Known Limitations
- Batch/on-demand rule evaluation (`POST /api/rules/evaluate`) rather than distributed stream processing.
- Single-indicator (`source_ip`) correlation key in the built-in correlation engine.

## 16. Future Improvements
- Multi-key entity correlation (username + hostname + SHA-256).
- Scheduled background correlation workers and Sigma-subset YAML import.
