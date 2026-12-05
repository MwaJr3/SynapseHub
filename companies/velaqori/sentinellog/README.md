# SentinelLog — Cybersecurity Log Analyzer

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 5 (Beginner–Intermediate)**

SentinelLog is a local security log analyzer offering both a standalone Python CLI (`python -m app.cli`) and a full-stack FastAPI + React investigation workspace. It parses untrusted `.log`, `.txt`, and `.csv` telemetry, tolerates malformed lines without crashing, detects suspicious authentication/error bursts, redacts credential tokens, and exports text, JSON, CSV, and HTML reports.

## 2. Real-World Security Problem
Raw authentication and application logs mix valid events, malformed lines, and accidentally logged tokens. Analysts need structured counts, time-windowed pattern rules, and honest triage framing without treating every failed login as a confirmed intrusion.

## 3. Learning Objectives
- Parse untrusted syslog/auth/CSV inputs defensively while recording malformed line numbers and reasons.
- Implement configurable sliding-window rules (`repeated_failures`, `multi_account_spray`, `success_after_failures`, `error_spike`).
- Redact `password=`, `token=`, `api_key=`, and `Bearer` strings before exporting evidence.
- Enforce per-user authorization in the web API and expose a zero-dependency CLI JSON contract for `SecOps Dash`.

## 4. Threat Model and Trust Boundaries
- **Untrusted input:** Log files and CSV uploads (may contain malformed timestamps, HTML/script payloads, oversized lines, or leaked tokens).
- **Mitigations:** Bounded upload/file size (`5 MiB` default), `O_NOFOLLOW` regular-file verification, HTML escaping in reports, credential pattern redaction, scrypt password hashing, and server-side ownership checks on every dataset/report.

## 5. Architecture Overview
```text
CLI: backend/app/cli.py -> parsing.py -> detection.py -> JSON / HTML / text
Web: frontend (React/Vite) -> backend/app/routes.py -> parsing.py + detection.py + reporting.py -> SQLite/PostgreSQL
```

## 6. Feature List
- **Standalone CLI (`app.cli`):** Offline `.log`/`.txt`/`.csv` analysis with `--failure-threshold`, `--spray-threshold`, `--window-minutes`, `--json`, and `--html`.
- **Web Workspace:** Dataset upload, searchable event table, configurable detection rules, chronological frequency charts, and CSV/JSON exports.
- **Malformed-record accounting:** Corrupt rows are counted and surfaced rather than crashing or silently vanishing.
- **Secret redaction:** Inline token/password assignments are scrubbed in exported snippets.

## 7. Safety and Ethical Use Notes
- Bundled examples (`backend/examples/*.log`, `*.csv`) are 100% synthetic.
- Detections represent suspicious statistical patterns for human review, never proof of malicious intent.

## 8. Tech Stack
- **CLI:** Python 3.11+ standard library only.
- **Web Backend:** FastAPI, SQLAlchemy, Pydantic, SQLite (PostgreSQL-ready).
- **Frontend:** React 19, TypeScript, Tailwind CSS 4, Vite.

## 9. Project Structure
```text
companies/velaqori/sentinellog/
├── .env.example
├── docs/DETECTION_LOGIC.md
├── backend/
│   ├── pyproject.toml
│   ├── requirements.txt
│   ├── examples/ (sample_auth.log, sample_events.csv, malformed_records.log)
│   ├── app/ (cli.py, parsing.py, detection.py, reporting.py, routes.py, security.py, seed.py)
│   └── tests/ (31 pytest tests)
└── frontend/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/sentinellog/backend
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
See `.env.example`: `SENTINELLOG_DATA_DIR` (`data`), `DATABASE_URL` (`sqlite:///data/sentinellog.db`), `SENTINELLOG_MAX_UPLOAD_BYTES` (`5242880`).

## 12. Usage Examples
```bash
# Standalone CLI
cd companies/velaqori/sentinellog/backend
python3 -m app.cli examples/sample_auth.log --json
python3 -m app.cli examples/sample_auth.log --html /tmp/log-report.html

# Web API + Demo Seed
python3 -m app.seed
python3 -m uvicorn app.main:app --port 8000
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "format": "text",
  "counts": {"total_events": 7, "failed_logins": 6, "successful_logins": 1, "findings": 2},
  "disclaimer": "Detections are heuristic suspicious patterns over untrusted log input, not proof of malicious activity."
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/sentinellog/backend && python -m pytest tests/ -v
cd ../frontend && npm test
```
31 backend tests + 5 frontend tests covering syslog/CSV parsing, malformed lines, sliding-window rules, CLI JSON/HTML redaction, and per-user authorization.

## 15. Known Limitations
- Syslog timestamps without an explicit year default to the current UTC year.
- File-oriented batch analysis rather than continuous syslog socket streaming.

## 16. Future Improvements
- JSONL / Windows Event XML parsers.
- Streaming tail mode with checkpoint offsets.
