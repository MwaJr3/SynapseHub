# FileGuard — File Integrity Monitoring System

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 7 (Intermediate)**

FileGuard is a scoped File Integrity Monitoring (FIM) system providing both a standalone local CLI (`python -m app.cli baseline|scan`) and a full-stack FastAPI + React workspace. It records trusted SHA-256 baselines, rescans monitored scopes, classifies `matched`, `changed`, `missing`, `new`, and `inaccessible` files, and maintains historical scan records without ever modifying monitored files.

## 2. Real-World Security Problem
Unauthorized changes to configuration files, web roots, or deployment artifacts often go unnoticed until an outage or breach investigation. Defenders need repeatable baseline comparison with immutable file identities and zero destructive auto-remediation.

## 3. Learning Objectives
- Separate pure cryptographic baseline comparison (`integrity.py`) from persistence, API routes, and CLI reporting.
- Use immutable file UIDs rather than database row IDs so deletion + re-creation cannot misclassify files.
- Enforce explicit directory scope, symlink refusal, and read-only scanning.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** Monitored directory/workspace integrity state and baseline provenance.
- **Trust boundary:** Monitored files (untrusted content/symlinks), baseline JSON/DB records, and authenticated web sessions.
- **Mitigations:** Read-only `O_NOFOLLOW` file inspection, refusal to overwrite existing CLI baselines, explicit `inaccessible` reporting, scrypt password hashing, and per-user workspace isolation.
- **Limitation:** If an attacker controls both the monitored files and an unauthenticated local baseline, they can rewrite both; store baselines on read-only or separate media.

## 5. Architecture Overview
```text
CLI: backend/app/cli.py -> integrity.py -> fileguard-baseline-v1 JSON & scan report
Web: frontend (React) -> backend/app/routes.py -> integrity.py + reporting.py -> SQLite/PostgreSQL
```

## 6. Feature List
- **Standalone CLI (`app.cli`):** `baseline <dir> <out.json>` and `scan <baseline.json> [--root <dir>] [--json]`.
- **Web FIM Workspace:** Multi-workspace file registration, versioned baselines, historical scans, severity-ranked findings, and CSV/JSON export.
- **Immutable UID tracking:** Prevents SQLite primary-key reuse bugs across deleted/re-added files.
- **Zero auto-repair:** Never deletes, restores, or alters monitored files.

## 7. Safety and Ethical Use Notes
- Monitor only directories you own or are explicitly authorized to audit.
- Matching SHA-256 digests prove byte identity since baseline creation, not absence of pre-existing vulnerabilities.

## 8. Tech Stack
- **CLI:** Python 3.11+ standard library only.
- **Web Backend:** FastAPI, SQLAlchemy, Pydantic, SQLite.
- **Frontend:** React 19, TypeScript, Tailwind CSS 4, Vite.

## 9. Project Structure
```text
companies/velaqori/fileguard/
├── .env.example
├── backend/
│   ├── pyproject.toml
│   ├── requirements.txt
│   ├── app/ (cli.py, integrity.py, reporting.py, routes.py, models.py, security.py, seed.py)
│   └── tests/ (17 pytest tests)
└── frontend/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/fileguard/backend
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
See `.env.example`: `FILEGUARD_DATA_DIR` (`data`), `DATABASE_URL` (`sqlite:///data/fileguard.db`).

## 12. Usage Examples
```bash
# Standalone CLI
cd companies/velaqori/fileguard/backend
python3 -m app.cli baseline ./monitored_dir /tmp/fg-baseline.json
python3 -m app.cli scan /tmp/fg-baseline.json --json

# Web API
python3 -m app.seed
python3 -m uvicorn app.main:app --port 8001
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "counts": {"matched": 1, "changed": 1, "missing": 1, "new": 1, "inaccessible": 0},
  "disclaimer": "FileGuard monitors an explicit directory scope in read-only mode."
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/fileguard/backend && python -m pytest tests/ -v
cd ../frontend && npm test
```
17 backend tests + 3 frontend tests covering SHA-256 vectors, CLI baseline/scan lifecycle, UUID reuse regression, upload validation, and user isolation.

## 15. Known Limitations
- Polling/scheduled scan model rather than kernel `inotify`/`fanotify` real-time hooks.
- Whole-file SHA-256 comparison.

## 16. Future Improvements
- HMAC-authenticated baseline export in the web UI.
- Optional OS filesystem event watcher triggering scoped rescans.
