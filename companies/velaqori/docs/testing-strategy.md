# Testing strategy

The python-cybersecurity-lab.yml workflow runs a separate matrix job for each of the 20 projects so a dependency or test failure in one application does not silently skip another. It installs the project's requirements-dev.txt when present, otherwise its requirements.txt, and executes python -m pytest tests/ -q from that project's documented working directory.

## Required test layers

- **Unit:** deterministic hashing, parsing, feature extraction, scoring, rule evaluation, path validation and report normalization.
- **Integration:** temporary filesystems, isolated SQLite databases, API boundaries, subprocess adapters and persistence.
- **Security/negative:** malformed data, path escapes, symlinks, redaction, tampered ciphertext, unauthorized access, external-target allowlists, rate limits and failure-state reporting.
- **Browser:** frontend type checks, component tests and Playwright smoke/accessibility checks are tracked independently from Python tests.

## Evidence discipline

Only report a test as passing when the relevant command actually ran on the commit under review. A workflow that is queued, cancelled, blocked or failed is not a passing result. Synthetic fixtures must be labelled and must not contain real credentials or confidential telemetry.
