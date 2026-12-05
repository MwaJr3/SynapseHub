# LoginSense — Suspicious Login Detection System

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 12 (Intermediate)**

LoginSense normalizes authentication events (`sshd` / auth log formats) and computes **transparent, additive heuristic risk scores** across repeated failures, multi-account password spraying, failure-to-success sequences, and off-hours sign-ins—listing the exact weighted signals behind every finding.

## 2. Real-World Security Problem
Black-box 'AI anomaly' login detectors frustrate SOC analysts when they flag normal user password typos without explaining which factors contributed, or fabricate geolocation claims from missing/private IP addresses.

## 3. Learning Objectives
- Normalize authentication timestamps, users, source IPs, and outcomes from untrusted logs.
- Build an explainable, weight-documented risk scoring engine (`app/detect.py`).
- Verify low false-positive behavior on ordinary working-hours login patterns.

## 4. Threat Model and Trust Boundaries
- **Untrusted input:** Authentication log files containing attacker-controlled usernames (`invalid user ...`) and malformed lines.
- **Mitigations:** Strict regex normalization without shell/eval, graceful skipping of unparseable lines, zero external GeoIP queries, and explicit `PARTIAL` signaling when zero events are parsed.

## 5. Architecture Overview
```text
app/cli.py -> app/parse.py (auth event normalization)
           -> app/detect.py (weighted heuristic rules & explanations)
           -> JSON / text report
```

## 6. Feature List
- Detects brute-force bursts, password spraying across distinct accounts, post-failure logins, and off-hours activity.
- Explicit per-finding score breakdown naming each contributing signal and weight.
- Zero-dependency JSON output consumed by `SecOps Dash`.

## 7. Safety and Ethical Use Notes
- Failed logins are common operational noise (expired cached credentials, VPN reconnects) and are **never proof of compromise**.
- LoginSense never locks accounts or modifies firewall rules.

## 8. Tech Stack
- **Runtime:** Python 3.11+ standard library only.
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/loginsense/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/ (cli.py, parse.py, detect.py, ...)
├── data/sample_auth.log
└── tests/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/loginsense
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
No secrets or network services required; scoring weights are transparent constants in `app/detect.py`.

## 12. Usage Examples
```bash
python3 -m app.cli data/sample_auth.log
python3 -m app.cli data/sample_auth.log --json
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "events": 14,
  "findings": [
    {"rule": "failure-then-success", "severity": "high", "score": 75, "source": "203.0.113.42"}
  ]
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/loginsense
python -m pytest tests/ -v
```
Covers malformed lines, each detection rule, off-hours bonus, benign working-hours zero-finding baseline, and report disclaimers.

## 15. Known Limitations
- Single-log batch scoring without persistent per-user historical behavioral baselines.
- Does not infer physical geography from IP addresses.

## 16. Future Improvements
- JSON/OIDC identity-provider sign-in log adapters.
- Configurable YAML risk-weight profiles.
