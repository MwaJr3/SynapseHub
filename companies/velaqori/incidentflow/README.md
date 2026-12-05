# IncidentFlow — Incident Lifecycle and Forensic Casework Web Companion

## 1. Project Title and Summary
**Web Companion to Project 14 (`IncidentFlow CLI`)**

Full-stack FastAPI + React incident response casework application enforcing lifecycle transitions (`new -> triaged -> contained -> resolved -> closed`), RBAC (`observer`, `responder`, `lead`), append-only audit trails, responder tasks, and SHA-256 evidence intake.

## 2. Real-World Security Problem
Coordinating multi-responder incident tasks, lifecycle approvals, and evidence checksums across chat threads leads to lost decisions and unauthorized premature case closure.

## 3. Learning Objectives
- Server-side state-machine enforcement (`409` on illegal transitions) and lead-only case closure.
- Append-only mutation auditing and PBKDF2 + TOTP MFA authentication.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** Case lifecycle records, audit trail immutability, and user sessions.
- **Mitigations:** Role checks on every endpoint, duplicate evidence SHA-256 detection, generic auth errors, and explicit non-admissibility disclaimers.

## 5. Architecture Overview
```text
frontend (React/Vite) -> backend/app/main.py -> services.py + engine/intake.py -> SQLite/PostgreSQL
```

## 6. Feature List
- Lifecycle state machine, RBAC (`observer`/`responder`/`lead`), append-only audit log, responder task board, SHA-256 evidence intake, and per-incident JSON export.

## 7. Safety and Ethical Use Notes
- Operational workflow tracker only; timestamps reflect entry time and do not establish legal admissibility.

## 8. Tech Stack
- **Backend:** Python 3.11+, FastAPI, SQLAlchemy, Alembic.
- **Frontend:** React, TypeScript, Vite.

## 9. Project Structure
```text
companies/velaqori/incidentflow/
├── .env.example
├── backend/ (app/, alembic/, tests/, pyproject.toml, requirements.txt)
└── frontend/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/incidentflow/backend
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
See `.env.example` (`DATABASE_URL`, session configuration).

## 12. Usage Examples
```bash
cd companies/velaqori/incidentflow/backend
python -m uvicorn app.main:app --port 8017
```

## 13. Sample Inputs and Expected Outputs
Exports structured incident JSON containing `status`, `timeline`, `tasks`, `evidence`, and forensic boundary notes.

## 14. Testing and Verification
```bash
cd companies/velaqori/incidentflow/backend && python -m pytest tests/ -v
cd ../frontend && npm test
```

## 15. Known Limitations
- Web companion ingests text artifacts; use `incidentflow-cli` for local binary/document filesystem intake.

## 16. Future Improvements
- Direct import of signed `incidentflow-cli` JSON bundles.
