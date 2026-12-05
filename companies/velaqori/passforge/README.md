# PassForge — Secure Password and Passphrase Generator

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 1 (Beginner)**

PassForge is a local command-line credential generator that creates passwords and passphrases using Python's cryptographically secure `secrets` CSPRNG, enforces explicit character-class policies, and optionally writes output files with `0600` owner-only permissions.

## 2. Real-World Security Problem
Developers and administrators frequently rely on predictable human-chosen passwords, non-cryptographic `random` PRNGs, or third-party web generators that expose newly created credentials over the network or persist them in browser history.

## 3. Learning Objectives
- Distinguish OS-backed CSPRNG (`secrets`) from non-cryptographic pseudo-randomness (`random`).
- Separate policy validation (`PasswordPolicy`) from generation and CLI argument parsing.
- Handle generated secrets safely in memory and enforce restrictive `0600` POSIX permissions on explicit export.
- Test randomized security code deterministically via policy invariants and injectable CSPRNG failure checks.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** Newly generated passwords and passphrases.
- **Trust boundary:** Local terminal process and user-owned destination path when `--out` is explicitly requested.
- **Mitigations:** Never logs generated secrets, never transmits data over the network, refuses empty character sets or lengths outside `8..128`, and refuses to overwrite existing export files unless explicitly permitted.
- **Out of scope:** Encrypted long-term secret storage (use a dedicated password manager) and compromised local OS kernels/keyloggers.

## 5. Architecture Overview
```text
app/cli.py -> app/generator.py -> app/config.py (PasswordPolicy & presets)
           -> app/export.py    -> app/policy_check.py
```
`cli.py` parses flags; `config.py` validates rules and named presets (`web`, `legacy`, `wifi`, `passphrase`); `generator.py` performs CSPRNG selection; `export.py` writes `0600` files without echoing secret values to stdout.

## 6. Feature List
- `generate` — Create `N` passwords (`--length 8..128`) with guaranteed inclusion across enabled character classes.
- `passphrase` — Create `N` multi-word passphrases from the bundled local word list.
- `presets` & `generate --preset` — Explicit policy presets (`web`, `legacy`, `wifi`, `passphrase`) with documented security trade-offs.
- `explain` & `properties` — Plain-language explanation of active rules and what entropy/length do and do not guarantee.
- `--out <file>` — Explicit local export with `0o600` permissions and overwrite protection.

## 7. Safety and Ethical Use Notes
- Authorized personal and defensive administrative credential generation only.
- Generated credentials are never logged, stored in history tables, or sent externally.
- When `--out` is used, secret values are written directly to the `0600` file rather than printed to terminal scrollback.

## 8. Tech Stack
- **Runtime:** Python 3.11+ standard library only (`secrets`, `string`, `os`, `stat`, `argparse`, `dataclasses`).
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/passforge/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/
│   ├── cli.py
│   ├── config.py
│   ├── export.py
│   ├── generator.py
│   └── policy_check.py
└── tests/
    └── test_passforge.py
```

## 10. Installation and Setup
```bash
cd companies/velaqori/passforge
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
python -m pip install -e .
```

## 11. Configuration and Environment Variables
PassForge requires no runtime secrets or external services. Policy parameters are passed via CLI flags; `.env.example` documents the zero-secret local execution posture.

## 12. Usage Examples
```bash
python3 -m app.cli generate --length 20 --count 3
python3 -m app.cli passphrase --words 6 --count 2
python3 -m app.cli explain --length 16
python3 -m app.cli generate --count 1 --out /tmp/new-cred.txt
```

## 13. Sample Inputs and Expected Outputs
```text
$ python3 -m app.cli explain --length 20
Policy: length=20, upper=True, lower=True, digits=True, symbols=True
Note: Cryptographic randomness resists guessing, but cannot protect against reuse or phishing.

$ python3 -m app.cli generate --count 1 --out /tmp/new-cred.txt
Saved 1 value(s) to /tmp/new-cred.txt (not displayed).
```

## 14. Testing and Verification
```bash
cd companies/velaqori/passforge
python -m pytest tests/ -v
```
Covers policy validation, character-class guarantees, disabled-group exclusion, `0600` file permissions, overwrite refusal, and CSPRNG routing verification.

## 15. Known Limitations
- Generation is not credential storage or rotation management.
- PassForge does not score user-supplied passwords (see Project 3 `PassMeter`) or query external breach corpora.

## 16. Future Improvements
- Optional policy configuration files (TOML/JSON) with schema validation.
- Optional time-bounded clipboard helper with explicit platform security caveats.
