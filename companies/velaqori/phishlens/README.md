# PhishLens — Phishing Email Indicator Analyzer (Web + CLI)

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 6 (Intermediate)**

PhishLens parses raw `.eml` / RFC 5322 email messages passively to surface phishing indicators—sender/Reply-To mismatches, deceptive anchor text vs href hosts, URL userinfo tricks, punycode/deep subdomains, risky attachment extensions, and urgency language—with defanged evidence and analyst triage casework.

## 2. Real-World Security Problem
Analysts triaging suspected phishing emails risk triggering tracking pixels or drive-by payloads if they open messages or click links in live clients, yet manual raw-header inspection is slow and error-prone.

## 3. Learning Objectives
- Parse MIME multipart messages, headers, HTML anchors, and attachment metadata safely using stdlib parsers.
- Defang extracted URLs (`hxxps://`) and never fetch remote links or render remote images.
- Separate indicator rules (`engine/rules.py`) from analyst disposition workflows (`phishing`, `suspicious`, `legitimate`, `false_positive`).

## 4. Threat Model and Trust Boundaries
- **Untrusted input:** Adversarial `.eml` messages containing malformed MIME parts, script tags, deceptive display names, and malicious URLs.
- **Mitigations:** Passive offline parsing only (zero outbound HTTP/DNS requests), HTML tag stripping during link extraction, URL defanging in all reports, PBKDF2 + TOTP MFA authentication, and explicit review disclaimers.

## 5. Architecture Overview
```text
CLI companion: companies/velaqori/phishlens-cli/app/cli.py
Web platform:  frontend (React) -> backend/app/main.py -> backend/app/engine/{parse,rules,report}.py -> SQLite
```

## 6. Feature List
- Header mismatch checks (`From` vs `Reply-To` / `Return-Path` domain divergence).
- HTML visible-link vs `href` domain mismatch, `@` userinfo obfuscation, IP-literal hosts, and deep subdomain detection.
- Risky attachment extension warnings (`.exe`, `.scr`, `.hta`, `.js`, `.iso`, double extensions).
- Urgency/credential-pressure lexical signal flagging with plain-language explanations.
- Casework history, analyst notes, dispositions, and JSON report export.

## 7. Safety and Ethical Use Notes
- Extracted links and attachments are **never fetched, opened, or executed**.
- Findings are heuristic indicators for human review; legitimate marketing emails often trigger sender-mismatch warnings, while spear-phishing from a compromised legitimate mailbox can pass structural checks.

## 8. Tech Stack
- **Backend & Engine:** Python 3.11+, stdlib `email` + `html.parser`, FastAPI, SQLAlchemy, Alembic.
- **Frontend:** React, TypeScript, Vite.

## 9. Project Structure
```text
companies/velaqori/phishlens/
├── .env.example
├── backend/
│   ├── pyproject.toml
│   ├── requirements.txt
│   ├── app/ (main.py, models.py, security.py, engine/{parse,rules,report}.py)
│   └── tests/
└── frontend/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/phishlens/backend
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
See `.env.example` (`DATABASE_URL`, `SECRET_KEY` placeholder for local session signing).

## 12. Usage Examples
```bash
# CLI companion
cd companies/velaqori/phishlens-cli
python3 -m app.cli data/phishy.eml --json

# Web backend
cd ../phishlens/backend
python3 -m uvicorn app.main:app --port 8015
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "findings": [
    {"rule": "reply-to-mismatch", "severity": "medium", "evidence": "From=billing@example.com vs Reply-To=collect@evil-demo.test"},
    {"rule": "deceptive-link-text", "severity": "high", "evidence": "hxxp://login-verify.test/auth"}
  ],
  "disclaimer": "Indicators are review warnings, not proof of maliciousness or safety."
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/phishlens/backend && python -m pytest tests/ -v
cd ../../phishlens-cli && python -m pytest tests/ -v
```
Covers benign vs phishing `.eml` fixtures, attachment warnings, URL defanging, MFA/session auth, and Alembic migrations.

## 15. Known Limitations
- Evaluates recorded `Authentication-Results` headers passively rather than performing live DNS SPF/DKIM cryptographic verification.
- Does not detonate attachments or inspect encrypted archive contents.

## 16. Future Improvements
- Offline `Authentication-Results` / ARC chain parser.
- IDN homograph (`xn--`) script-mixing detector.
