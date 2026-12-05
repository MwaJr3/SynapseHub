# SecOps Dash — Python Security Automation Capstone Dashboard

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 20 (Expert Capstone)**

SecOps Dash is an offline-first security operations and defensive automation capstone (FastAPI + thread-safe SQLite WAL + React/TypeScript) that orchestrates **11 sibling security modules across all 10 Master Prompt defensive capabilities** via strict, shell-free subprocess CLI/JSON contracts—preserving decoupled project boundaries, enforcing explicit `allowed_roots` scope authorization, deduplicating findings across runs, and **never conflating failed, skipped, or partial runs with a clean status**.

## 2. Real-World Security Problem
Security teams run disparate point tools (hash checkers, FIM scanners, secret scanners, dependency auditors, log/auth analyzers, header checkers, PCAP analyzers, IOC enrichers, host monitors, and forensic custody trackers) whose outputs vary wildly—and naive dashboards dangerously display '0 findings (Green)' when a scanner actually crashed, timed out, or parsed zero events.

## 3. Learning Objectives
- Integrate independent sibling tools exclusively through explicit `subprocess.Popen` argument arrays (`shell=False`), bounded timeouts, and normalized `Finding` schemas—zero cross-project private Python imports.
- Enforce closed-by-default configuration (`enabled_modules=[]`, `allowed_roots=[]`) and path-traversal/symlink scope guards (`within()`).
- Separate `clean` strictly from `findings`, `partial`, `failed`, `cancelled`, `unavailable`, and `skipped` in both backend verdicts and React UI states.
- Provide thread-safe SQLite WAL run history, cross-run diffing (`new`/`resolved`/`unchanged`), finding triage workflows, and JSON/escaped-HTML + consolidated incident reports.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** Host filesystem outside authorized roots, integrity of security posture verdicts, and dashboard availability.
- **Trust boundary:** Browser API mutations (`/api/capstone/*`), configured module paths, and untrusted JSON stdout from child tool processes.
- **Mitigations:** `X-Requested-With: secops-dash` CSRF mutation guard, `GET` endpoints never trigger scans, `Path.resolve()` containment inside `allowed_roots` minus `excluded_paths`, hard subprocess timeout + output byte caps, HTML escaping + strict CSP on `/report.html`, and `threading.RLock()` + SQLite WAL concurrency safety.

## 5. Architecture Overview
```mermaid
flowchart TD
    UI["React Capstone UI (/dashboard, port 5328 dev)"] --> API["FastAPI /api/capstone/*"]
    API --> SVC["Dashboard Service (service.py)"]
    SVC --> DB[("Thread-Safe SQLite WAL (db.py)")]
    SVC --> ADP["Subprocess Adapters (adapters.py, shell=False)"]
    ADP --> M1["hashcheck | fileguard | secretscan | dependsecure"]
    ADP --> M2["sentinellog | loginsense | headercheck | netscope"]
    ADP --> M3["threatintel | hostwatch | incidentflow"]
```
Also includes the offline event-triage training console at `/` (`app/ingest.py`, `app/triage.py`).

## 6. Feature List
- **All 10 Master Prompt Capabilities Integrated (`11` Modules):**
  1. File hashing & manifest verification (`hashcheck`)
  2. File integrity monitoring (`fileguard`)
  3. Secret scanning with redaction (`secretscan`)
  4. Python dependency vulnerability auditing (`dependsecure`)
  5. General cybersecurity log analysis (`sentinellog`)
  6. Suspicious login detection (`loginsense`)
  7. HTTP security configuration/headers checking (`headercheck`)
  8. Offline network capture analysis (`netscope`)
  9. Threat intelligence indicator enrichment (`threatintel`)
  10. Endpoint path/process observation (`hostwatch`) & forensic custody/incident reporting (`incidentflow` + `/api/capstone/incident-report.json`)
- **Honest Posture Verdict:** Reports `no_data`, `incomplete`, `findings`, or `clean` (`clean` requires every executed module to finish with `RunStatus.CLEAN`).
- **Deduplication & Triage:** Stable `sha256(tool|rule_id|location)` fingerprints, `first_seen`/`seen_count` tracking, `open`/`acknowledged`/`in_progress`/`resolved`/`accepted_risk` workflow, and run-to-run diffing (`/api/capstone/runs/{a}/compare/{b}`).

## 7. Safety and Ethical Use Notes
- Closed by default: opening the dashboard executes zero scans until an operator explicitly configures `allowed_roots`, `module_scopes`, `enabled_modules`, and triggers a run.
- Zero automatic remediation: playbooks and remediations are manual analyst guidance.

## 8. Tech Stack
- **Backend:** Python 3.11+, FastAPI, Uvicorn, SQLite (WAL + `RLock`).
- **Frontend:** React 19, TypeScript, Tailwind CSS, Vite (configured on port `5328`).
- **Testing:** `pytest` (26 backend tests) + `Vitest` (2 frontend tests).

## 9. Project Structure
```text
companies/velaqori/secops-dash/
├── .env.example
├── portfolio.json
├── pyproject.toml
├── requirements.txt
├── app/
│   ├── main.py, ingest.py, triage.py
│   └── capstone/ (adapters.py, api.py, config.py, db.py, models.py, service.py)
├── data/ (assets.json, events.json)
├── frontend/ (src/, vite.config.ts, package.json)
└── tests/ (test_capstone.py, test_secops_dash.py)
```

## 10. Installation and Setup
```bash
cd companies/velaqori/secops-dash
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
cd frontend && npm install
```

## 11. Configuration and Environment Variables
See `.env.example`: `SECOPS_CONFIG` (defaults to `data/secops-config.json`) and `SECOPS_DB` (defaults to `data/secops-history.db`).

## 12. Usage Examples
```bash
# Build frontend and serve unified API + /dashboard
cd companies/velaqori/secops-dash/frontend && npm run build
cd ..
python3 -m uvicorn app.main:app --port 8020

# Or run Vite dev server on port 5328 proxying /api -> :8020
cd frontend && npm run dev
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "verdict": {
    "state": "incomplete",
    "text": "Coverage is incomplete: secretscan did not complete successfully."
  },
  "note": "'clean' is shown only for a module whose latest run completed successfully with no findings."
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/secops-dash && python -m pytest tests/ -v --cov=app
cd frontend && npm test && npm run build
```
26 backend tests (85% total coverage; `db.py` 93%, `service.py` 93%, `models.py` 98%) including concurrent multi-threaded execution across sibling tool adapters, plus frontend unit and production build checks.

## 15. Known Limitations
- Local single-host subprocess execution; not a distributed fleet orchestrator.
- Scheduled background cron execution remains disabled by default to prevent unattended scanning.

## 16. Future Improvements
- Authenticated multi-analyst RBAC on `/api/capstone/*`.
- Signed SARIF 2.1.0 export for CI/CD code-scanning integration.
