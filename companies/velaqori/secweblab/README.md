# SecWebLab — Local Web Application Security Testing Lab

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 16 (Advanced)**

SecWebLab combines a passive static code/markup security reviewer with an **isolated in-process web security training lab** (`--lab vulnerable|hardened|both`). It runs identical automated defensive checks (IDOR document ownership, admin RBAC, input validation, generic authentication errors, security headers, and denial audit logging) against paired vulnerable and remediated FastAPI fixtures—opening zero network sockets and explicitly refusing external URLs.

## 2. Real-World Security Problem
Students learning web application security need to see exactly how broken access control, verbose auth errors, and missing validation fail—and verify how server-side fixes pass—without running exploit scanners or pointing tools at external websites.

## 3. Learning Objectives
- Contrast vulnerable vs hardened server-side implementations using repeatable automated security assertions.
- Passively detect risky code/DOM sinks (`innerHTML`, `eval`/`exec`, `pickle.loads`, `shell=True`) with OWASP Top 10 mapping and concrete fixes.
- Enforce strict local-only scope (refusing remote `http://`/`https://` targets and symbolic links).

## 4. Threat Model and Trust Boundaries
- **Safety boundary:** Strictly local and non-exploitative.
- **Mitigations:** Dynamic checks execute exclusively in-memory via FastAPI `TestClient` against synthetic fixtures (zero listening ports, zero outbound sockets); CLI explicitly rejects URL arguments (`http://`, `https://`, `://`) and symlinks with exit code `2`.

## 5. Architecture Overview
```text
app/cli.py -> app/training.py (paired vulnerable & hardened FastAPI fixtures + 6 security checks)
           -> app/extract.py  (passive Python/HTML pattern analysis) -> app/findings.py
```

## 6. Feature List
- `--lab vulnerable` — Demonstrates 6 repeatable security failures with evidence and remediation guidance.
- `--lab hardened` — Verifies all 6 checks pass when ownership, RBAC, input bounds, generic auth errors, headers, and audit logs are enforced.
- `--lab both --json` — Side-by-side structured comparison.
- Passive local file/directory review (`data/sample_unsafe.py`, `data/sample_xss.html`, `data/sample_safe.py`).

## 7. Safety and Ethical Use Notes
- **Never target external websites:** SecWebLab is an isolated educational lab, not an offensive DAST crawler or fuzzer, and refuses remote URLs.
- Absence of findings in passive static checks is **not proof** that an application is secure.

## 8. Tech Stack
- **Runtime:** Python 3.11+, FastAPI + Starlette `TestClient` (`httpx`).
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/secweblab/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/ (cli.py, extract.py, findings.py, training.py)
├── data/ (sample_safe.py, sample_unsafe.py, sample_xss.html)
└── tests/ (test_lab.py, test_secweblab.py)
```

## 10. Installation and Setup
```bash
cd companies/velaqori/secweblab
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
Zero external configuration; runs 100% offline in-process.

## 12. Usage Examples
```bash
python3 -m app.cli --lab both --json
python3 -m app.cli data/
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "fixture": "hardened",
  "status": "passed",
  "findings": []
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/secweblab
python -m pytest tests/ -v --cov=app
```
8 tests covering vulnerable fixture detection, hardened fixture verification, static OWASP sink checks, clean baseline sample, external URL rejection, and symlink refusal.

## 15. Known Limitations
- Static scanner uses AST/regex heuristics rather than inter-procedural taint analysis.
- Lab fixtures use simplified in-memory synthetic tokens for classroom clarity.

## 16. Future Improvements
- Python `ast` taint-flow lessons for SQL parameterization and SSRF allowlisting.
- CSRF state-changing form fixture comparison.
