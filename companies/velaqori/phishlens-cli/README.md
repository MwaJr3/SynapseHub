# PhishLens CLI — Standalone Phishing Email Indicator Analyzer

## 1. Project Title and Summary
**CLI Companion to Project 6 (`PhishLens`)**

Standalone zero-network Python CLI for inspecting saved `.eml` messages, defanging URLs, and reporting sender/link/attachment phishing heuristics.

## 2. Real-World Security Problem
Responders on headless jump hosts need fast, offline `.eml` header and link triage without spinning up a database or web browser.

## 3. Learning Objectives
- Reuse clean MIME parsing and defanged indicator rules in a dependency-light CLI.
- Emit machine-readable JSON and human-readable explanations.

## 4. Threat Model and Trust Boundaries
- **Untrusted input:** Raw `.eml` files.
- **Mitigations:** Offline stdlib parsing, HTML tag stripping, URL defanging (`hxxp`), and zero attachment execution.

## 5. Architecture Overview
```text
app/cli.py -> app/parse.py -> app/rules.py -> app/report.py
```

## 6. Feature List
- Reply-To/From mismatch, deceptive anchor text, userinfo URLs, deep subdomains, risky attachment suffixes, and urgency phrasing.
- Text and `--json` output with defanged URLs.

## 7. Safety and Ethical Use Notes
- Passive analysis only; links are never visited and findings are review signals, not verdicts.

## 8. Tech Stack
- **Runtime:** Python 3.11+ standard library.
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/phishlens-cli/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/
├── data/
└── tests/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/phishlens-cli
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
None required (offline CLI).

## 12. Usage Examples
```bash
python3 -m app.cli data/sample_phish.eml --json
```

## 13. Sample Inputs and Expected Outputs
Outputs defanged URLs (`hxxps://...`), rule IDs, severities, and review disclaimers.

## 14. Testing and Verification
```bash
cd companies/velaqori/phishlens-cli && python -m pytest tests/ -v
```

## 15. Known Limitations
- Offline header inspection only; no live DNS SPF/DKIM lookup.

## 16. Future Improvements
- Batch directory `.eml` summary table.
