# HostWatch — Scoped Endpoint Security Monitoring System

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 18 (Expert)**

HostWatch is a strictly read-only, explicitly scoped endpoint observation CLI with SQLite history persistence (`app/store.py`). It observes user-specified `--watch` paths (with optional SHA-256 hashing) and non-sensitive process metadata (`psutil` when installed, graceful degradation when absent), detects cross-run file creations, deletions, size changes, and SHA-256 digest changes, and provides `--disable`, `--enable`, `--timeline`, `--report`, and `--purge` privacy controls.

## 2. Real-World Security Problem
Endpoint monitoring tools become privacy and stability hazards if they silently scrape command-line secrets, monitor the entire filesystem without consent, hide platform limitations, or kill processes automatically.

## 3. Learning Objectives
- Isolate OS collectors behind a mockable interface (`collectors.py`) that degrades explicitly when optional native packages (`psutil`) are unavailable.
- Persist observation snapshots locally in SQLite (`ObservationStore`) to detect cross-run file modifications, additions, and deletions.
- Provide explicit operator controls to pause (`--disable`), resume (`--enable`), inspect (`--timeline`, `--report`), and delete (`--purge`) collected telemetry.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** Monitored host stability, secret confidentiality in process arguments, and transparency of monitoring state.
- **Mitigations:** Collects PID, process name, CPU%, and RSS memory only (**command lines and environment variables are never collected**); inspects only explicit `--watch` paths; never terminates processes or modifies files; supports one-command SQLite history purge.

## 5. Architecture Overview
```text
app/cli.py -> app/collectors.py (SystemCollector, graceful psutil fallback)
           -> app/files.py      (scoped file metadata + SHA-256)
           -> app/rules.py      (cross-run hash/size/create/delete + memory signals)
           -> app/store.py      (SQLite observations, enable/disable state, timeline, purge)
```

## 6. Feature List
- Explicit `--watch <path>` file/directory observation with `--hash` SHA-256 tracking.
- Cross-run SQLite change detection (`file-hash-changed`, `file-changed`, `file-created`, `file-deleted`, `path-unavailable`).
- Graceful platform capability reporting (`unsupported-feature` informational note if `psutil` is absent).
- Operator lifecycle controls: `--db <file>` with `--disable`, `--enable`, `--timeline`, `--report`, and `--purge`.

## 7. Safety and Ethical Use Notes
- Run only on endpoints and directories you own or have explicit authorization to monitor.
- Unusual memory usage or file changes are **review signals, never proof of malware**, and HostWatch performs zero automatic containment.

## 8. Tech Stack
- **Runtime:** Python 3.11+ standard library (`sqlite3`, `hashlib`, `pathlib`, `json`) + optional `psutil`.
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/hostwatch/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/ (cli.py, collectors.py, files.py, rules.py, store.py)
└── tests/test_hostwatch.py
```

## 10. Installation and Setup
```bash
cd companies/velaqori/hostwatch
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
All scope and SQLite paths are explicit CLI flags (`--watch`, `--db`); see `.env.example`.

## 12. Usage Examples
```bash
python3 -m app.cli --db /tmp/hw.db --watch ./etc-copy --hash --json
python3 -m app.cli --db /tmp/hw.db --timeline --json
python3 -m app.cli --db /tmp/hw.db --disable
python3 -m app.cli --db /tmp/hw.db --purge
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "observation_id": 2,
  "alerts": [
    {"code": "file-hash-changed", "severity": "medium", "title": "Observed SHA-256 change: ./etc-copy/app.ini"}
  ],
  "disclaimer": "An unusual process or file change is NOT proof of malicious activity..."
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/hostwatch
python -m pytest tests/ -v --cov=app
```
7 tests (88% total coverage, `store.py` 100%) covering scoped scanning, missing-path markers, SHA-256 change detection, SQLite cross-run persistence, pause/enable/report/purge controls, and graceful `psutil` fallback.

## 15. Known Limitations
- Point-in-time snapshot polling rather than kernel auditd/eBPF event hooks.
- Does not inspect network sockets or process command lines by design.

## 16. Future Improvements
- Optional `inotify` directory watch loop writing to `ObservationStore`.
- Signed JSON snapshot export.
