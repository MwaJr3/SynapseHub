# SecretScan — Secret and API-Key Scanner

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 8 (Intermediate)**

SecretScan is an offline command-line secret scanner that inspects an explicitly selected directory for candidate cloud keys, bearer tokens, private-key blocks, JWTs, and credential-bearing connection URLs—reporting file, line, severity, and remediation guidance while strictly redacting every matched secret value.

## 2. Real-World Security Problem
Hardcoded API keys, database URLs, and PEM private keys committed to source trees are one of the fastest paths to cloud and repository compromise, yet naive grep scripts leak the full secret into CI logs and scan reports.

## 3. Learning Objectives
- Design modular regex/structural secret rules with low-noise directory/binary exclusions.
- Guarantee end-to-end secret redaction in console and JSON outputs.
- Support pre-commit / CI gating (`--fail-on-findings`) with clear exit codes.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** Source code confidentiality and any accidentally embedded credentials.
- **Trust boundary:** Explicitly supplied scan directory on local disk.
- **Mitigations:** Zero network transmission, automatic skipping of `.git`, `node_modules`, `.venv`, `dist`, and binary files, and mandatory redaction (`AKIA...` / `-----BEGIN...` values masked before Finding construction).

## 5. Architecture Overview
```text
app/cli.py -> app/scanner.py (scoped walk, binary/ignore filters) -> app/rules.py (pattern rules & redaction)
           -> JSON / text report
```

## 6. Feature List
- Detects AWS-style access keys, GitHub/Slack-style token formats, PEM private keys, JWTs, generic `password`/`api_key` assignments, and credentialed DB connection strings.
- Mandatory value redaction in every output channel.
- Skips binary files and build/dependency folders while reporting skipped item counts.
- Exports structured JSON (`--json <path>`) compatible with `SecOps Dash`.

## 7. Safety and Ethical Use Notes
- Scan only repositories and directories you are authorized to inspect.
- Pattern matches are **unverified candidates**, never live-tested against external APIs (SecretScan never probes cloud providers with discovered tokens).

## 8. Tech Stack
- **Runtime:** Python 3.11+ standard library only (`re`, `os`, `pathlib`, `json`, `argparse`).
- **Testing:** `pytest` with synthetic fake tokens only.

## 9. Project Structure
```text
companies/velaqori/secretscan/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/ (cli.py, rules.py, scanner.py, ...)
└── tests/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/secretscan
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
No secrets or external configuration required; rules and ignore lists are local.

## 12. Usage Examples
```bash
python3 -m app.cli ./my-project --json /tmp/secretscan-report.json
python3 -m app.cli ./my-project --fail-on-findings
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "files_scanned": 4,
  "findings": [
    {"rule": "aws-access-key-id", "severity": "high", "file": "a.env", "line": 1, "redacted": "AKIA************MPLE"}
  ],
  "skipped": []
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/secretscan
python -m pytest tests/ -v
```
Covers synthetic credential formats, exact line numbers, exclusion directories, binary skipping, and strict redaction enforcement.

## 15. Known Limitations
- Static pattern matching cannot confirm whether a token is active or revoked.
- Does not rewrite git history; leaked credentials must be rotated at the issuing service.

## 16. Future Improvements
- Shannon-entropy high-randomness string heuristics.
- `.secretscanbaseline` allowlist for documented test fixtures.
