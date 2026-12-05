# PassMeter — Password Strength Analyzer

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 3 (Beginner)**

PassMeter is an offline command-line password strength evaluator that inspects length, character diversity, repetition, keyboard/alphabet sequences, structural predictability, and bundled synthetic weak-password patterns—producing explainable heuristic guidance without ever logging or echoing the evaluated secret.

## 2. Real-World Security Problem
Opaque password meters label strings 'Strong' solely because they include one uppercase letter and `'!'` (`Summer2026!`), giving users false confidence, while cloud-connected meters risk leaking live user credentials.

## 3. Learning Objectives
- Decompose password evaluation into transparent, testable pattern detectors (`app/rules.py`).
- Explain heuristic entropy vs real adversary cracking dictionaries.
- Read interactive input via `getpass` and guarantee zero secret echo in text and JSON reports.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** User-supplied candidate passwords.
- **Trust boundary:** Stdin / hidden prompt / local synthetic batch file.
- **Mitigations:** Zero network calls, zero persistence, hidden `getpass` entry, and redaction assertions proving candidate strings never appear in stdout/JSON reports.

## 5. Architecture Overview
```text
app/cli.py -> app/analyzer.py -> app/rules.py (length, classes, repeats, sequences, weak list)
                              -> app/report.py (redacted text & JSON formatting)
```

## 6. Feature List
- Hidden interactive evaluation (`getpass`) and synthetic `--batch-file` evaluation.
- Named pattern detections: short length, missing character classes, repeated runs, keyboard walks (`qwerty`, `12345`), year/date suffixes, and common weak words.
- Actionable remediation advice per weakness.
- Text and `--json` output with strict secret redaction.

## 7. Safety and Ethical Use Notes
- Never enter live production credentials on shared command lines; use interactive hidden prompt or synthetic test inputs.
- Scores are heuristic estimates: the bundled weak list cannot prove absence from real-world credential-stuffing dumps.

## 8. Tech Stack
- **Runtime:** Python 3.11+ standard library only (`getpass`, `math`, `re`, `json`, `argparse`).
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/passmeter/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/
│   ├── cli.py
│   ├── rules.py
│   └── ...
└── tests/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/passmeter
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
No external configuration or API keys required (`.env.example` documents offline defaults).

## 12. Usage Examples
```bash
python3 -m app.cli
python3 -m app.cli --json
python3 -m app.cli --batch-file data/synthetic_passwords.txt
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "classification": "weak",
  "signals": ["common-weak-password", "sequential-characters"],
  "suggestions": ["Use a 4+ word random passphrase or 16+ random characters."],
  "disclaimer": "Heuristic estimate only; does not check external breach corpora."
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/passmeter
python -m pytest tests/ -v
```
Covers weak/common strings, sequences, repetitions, empty-input rejection, and non-echo redaction.

## 15. Known Limitations
- Offline heuristic model; does not query k-anonymity breach APIs.
- English-centric keyboard/dictionary patterns.

## 16. Future Improvements
- Optional offline Bloom-filter support for user-supplied public password lists.
- Side-by-side comparison mode against `zxcvbn`-style grammar estimators.
