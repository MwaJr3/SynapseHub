# DependSecure — Python Dependency Vulnerability Auditor

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 9 (Intermediate)**

DependSecure audits Python dependency declarations (`requirements.txt` and `pyproject.toml`) without executing or installing untrusted packages. It provides both a standalone CLI (`python -m app.cli`) with live `pip-audit` + air-gapped `--offline-advisories` modes and a full-stack FastAPI + React remediation tracker.

## 2. Real-World Security Problem
Python applications inherit transitive and pinned third-party vulnerabilities, yet running `pip install` to inspect untrusted manifests risks arbitrary code execution (`setup.py`), and network-disconnected scanners often mistake a failed advisory lookup for '0 vulnerabilities'.

## 3. Learning Objectives
- Parse `requirements.txt` and `pyproject.toml` (`tomllib`) purely as text/data.
- Invoke `pip-audit` safely via argument arrays (`--no-deps`, hard timeout, no shell) or evaluate deterministic offline advisory feeds.
- Strictly separate `completed` (`0` clean / `1` findings) from `failed` (`2` tool/network/parse failure).
- Track remediation tasks and require documented justification for `accepted_risk`.

## 4. Threat Model and Trust Boundaries
- **Untrusted input:** Uploaded or local `requirements.txt` / `pyproject.toml` files.
- **Mitigations:** Never executes `pip install` or package build hooks, enforces `256 KiB` manifest size cap and `O_NOFOLLOW` regular-file checks, isolates scanner subprocesses with argument lists and timeouts, and never reports failed scans as clean.

## 5. Architecture Overview
```text
CLI: backend/app/cli.py -> manifests.py + audit.py (pip-audit | offline JSON feed) -> JSON / text
Web: frontend (React) -> backend/app/routes.py -> manifests.py + audit.py + reporting.py -> SQLite/PostgreSQL
```

## 6. Feature List
- **Standalone CLI (`app.cli`):** Audits `requirements.txt` or `pyproject.toml` via `pip-audit` or `--offline-advisories <feed.json>`.
- **Safe Manifest Parsing:** Flags unpinned ranges, git/URL requirements, and syntax errors with line numbers.
- **Immutable Scan vs Workflow Separation:** Preserves raw advisory IDs, CVEs, and fix versions separately from analyst remediation state.
- **Enforced Risk Governance:** Server-side requirement for an exception rationale before marking any finding `accepted_risk`.

## 7. Safety and Ethical Use Notes
- Never automatically upgrades or installs packages on the host.
- Zero findings means no known advisory matched the declared versions in the queried feed—not that a package is bug-free.

## 8. Tech Stack
- **CLI:** Python 3.11+ stdlib (`tomllib`, `subprocess`, `json`) + `pip-audit`.
- **Web Backend:** FastAPI, SQLAlchemy, Pydantic, SQLite.
- **Frontend:** React 19, TypeScript, Tailwind CSS 4, Vite.

## 9. Project Structure
```text
companies/velaqori/dependsecure/
├── .env.example
├── backend/
│   ├── pyproject.toml
│   ├── requirements.txt
│   ├── examples/synthetic_advisories.json
│   ├── app/ (cli.py, manifests.py, audit.py, reporting.py, routes.py, models.py, seed.py)
│   └── tests/ (22 pytest tests)
└── frontend/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/dependsecure/backend
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
See `.env.example`: `DEPENDSECURE_DATA_DIR`, `DATABASE_URL`, and `SCAN_TIMEOUT_SECONDS` (`45` default).

## 12. Usage Examples
```bash
# Standalone CLI (offline deterministic feed or live pip-audit)
cd companies/velaqori/dependsecure/backend
python3 -m app.cli requirements.txt --json
python3 -m app.cli my_reqs.txt --offline-advisories examples/synthetic_advisories.json --json

# Web API
python3 -m app.seed
python3 -m uvicorn app.main:app --port 8002
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "status": "completed",
  "tool": "local-advisory-feed",
  "packages_parsed": 1,
  "findings": [
    {"package": "demo-vulnerable-lib", "version": "1.0.0", "advisory_id": "SYN-ADV-2026-0001", "fix_versions": ["1.0.2"]}
  ]
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/dependsecure/backend && python -m pytest tests/ -v
cd ../frontend && npm test
```
22 backend tests + 2 frontend tests covering manifest parsing, subprocess timeout/failure handling, offline advisory matching, RBAC/project isolation, and risk-exception validation.

## 15. Known Limitations
- `--no-deps` mode evaluates explicitly pinned versions; full transitive auditing requires a lockfile (`requirements.txt` with pinned transitive dependencies).
- Live `pip-audit` requires outbound access to PyPI/OSV unless `--offline-advisories` is supplied.

## 16. Future Improvements
- `poetry.lock` and `uv.lock` parsers.
- CycloneDX SBOM export.
