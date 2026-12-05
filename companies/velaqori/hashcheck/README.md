# HashCheck — File Hashing and Integrity Checker

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 2 (Beginner)**

HashCheck is a local, read-only command-line utility for streaming SHA-256 calculation, expected-digest comparison, and versioned JSON manifest creation and verification with optional HMAC-SHA256 baseline authentication.

## 2. Real-World Security Problem
Analysts and administrators need to confirm whether downloaded artifacts, configuration directories, or collected files have been modified, truncated, or replaced since a known-good state—without loading multi-gigabyte files into RAM or trusting unauthenticated hash lists blindly.

## 3. Learning Objectives
- Stream binary files in fixed chunks (`hashlib.sha256`) for constant-memory hashing.
- Separate directory discovery, hashing, manifest serialization, and verification reporting.
- Enforce strict path boundaries (`O_NOFOLLOW`, symlink refusal, traversal rejection, atomic no-overwrite creation).
- Authenticate manifests with `HMAC-SHA256` (`hmac.compare_digest`) so simultaneous file + manifest tampering is detected.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** Integrity verification state of target files and the trusted manifest.
- **Trust boundary:** Target directory (untrusted filenames/symlinks/permissions), manifest JSON (untrusted unless HMAC-verified), and optional HMAC key from environment variable.
- **Mitigations:** Refuses symlinks and `..` manifest paths, refuses to overwrite existing baselines, marks unreadable files `inaccessible` (never clean), and supports `--hmac-key-env`.
- **Limitation:** An unauthenticated manifest stored alongside writable files can be rewritten by an attacker with write access to both.

## 5. Architecture Overview
```mermaid
flowchart TD
    CLI["app/cli.py"] --> H["app/hashing.py (Streaming SHA-256 & Compare)"]
    CLI --> M["app/manifest.py (Manifest Schema, HMAC & Verify)"]
    CLI --> R["app/reporting.py (Text & JSON Output)"]
    M --> D["app/discovery.py (Non-Symlink Scoped Walk)"]
    M --> H
```

## 6. Feature List
- `hash <paths...>` — Single or batch streaming SHA-256 calculation.
- `compare <path> <expected_sha256>` — Constant-time expected-digest comparison (`0` match, `1` mismatch, `2` error).
- `manifest create <root> <dest>` — Atomic versioned JSON baseline creation.
- `manifest verify <root> <manifest>` — Classifies `unchanged`, `changed`, `missing`, `new`, and `inaccessible` files.
- `--hmac-key-env <VAR>` — Optional HMAC-SHA256 signing and verification for baselines.

## 7. Safety and Ethical Use Notes
- Strictly read-only on monitored files; never deletes, repairs, or overwrites target evidence.
- Secret HMAC keys are read only from environment variables, never CLI flags, and never echoed in output.

## 8. Tech Stack
- **Runtime:** Python 3.10+ standard library (`hashlib`, `hmac`, `json`, `os`, `pathlib`, `stat`, `tempfile`, `argparse`).
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/hashcheck/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/
│   ├── cli.py
│   ├── discovery.py
│   ├── hashing.py
│   ├── manifest.py
│   └── reporting.py
├── examples/evidence/
└── tests/
    └── test_cli.py
```

## 10. Installation and Setup
```bash
cd companies/velaqori/hashcheck
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
python -m pip install -e .
```

## 11. Configuration and Environment Variables
See `.env.example`. Optional `HASHCHECK_HMAC_KEY` (`>= 16` UTF-8 bytes) enables authenticated manifests when `--hmac-key-env HASHCHECK_HMAC_KEY` is supplied.

## 12. Usage Examples
```bash
python3 -m app.cli hash examples/evidence/asset-a.txt --json
python3 -m app.cli compare examples/evidence/asset-a.txt <expected_sha256>
python3 -m app.cli manifest create examples/evidence /tmp/baseline.json
python3 -m app.cli manifest verify examples/evidence /tmp/baseline.json --json
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "authenticated": false,
  "summary": {"unchanged": 2, "changed": 0, "missing": 0, "new": 0, "inaccessible": 0},
  "disclaimer": "A matching SHA-256 digest confirms byte identity against the recorded baseline; it does not prove file safety, origin authenticity, or an untampered unauthenticated manifest."
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/hashcheck
python -m pytest tests/ -v --cov=app
```
17 tests covering NIST SHA-256 vectors, `compare` match/mismatch, changed/missing/new/inaccessible classification, symlink/traversal rejection, overwrite refusal, and HMAC tamper detection.

## 15. Known Limitations
- Whole-file SHA-256 digesting only; does not identify byte offsets of changes.
- Unauthenticated manifests require out-of-band write-protected storage.

## 16. Future Improvements
- Detached asymmetric signatures (Ed25519) for multi-verifier distribution.
- Optional `.hashcheckignore` glob exclusions recorded in manifest metadata.
