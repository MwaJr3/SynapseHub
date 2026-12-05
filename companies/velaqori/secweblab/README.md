# SecWebLab — security code-review lab (CLI)

Cybersecurity catalogue **Project 16**.

## Overview
A training lab containing **deliberately insecure code/markup samples** plus
paired vulnerable and hardened in-process web fixtures. The passive source
analyzer produces evidence-backed findings; the local lab runner exercises
input validation, authentication/authorization, error handling, security
headers and audit logging without opening a network listener.

## Honesty & ethics (enforced + tested)
- Static source analysis is **passive** — no sample is executed or exploited.
- The web lab uses FastAPI TestClient in-process; it opens no socket and contacts
  no user-supplied or public target.
- Findings are **discussion starting points, NOT proof** of exploitability;
  severity labels are **indicative estimates**.
- **Absence of findings is NOT proof of safety** (stated in every report).
- All samples are in-repo; the tool is for reviewing **your own code** in
  local labs only.

## Coverage (deliberately small)
DOM-XSS indicators in markup; `eval`/`exec`; unsafe `pickle`; `subprocess
shell=True`. Each maps to an OWASP Top 10 (2021) style class label.

## Usage
```bash
python3 -m app.cli data/                 # passively scan the bundled code samples
python3 -m app.cli data/sample_unsafe.py --json
python3 -m app.cli --lab vulnerable     # expected findings from the unsafe fixture
python3 -m app.cli --lab hardened       # same checks pass after remediation
python3 -m app.cli --lab both --json    # compare both fixtures as JSON
```

The local web lab runs six repeatable checks: cross-user document access,
viewer-to-admin access, input validation, generic authentication failures,
browser security headers and audit logging of denied actions. The vulnerable
fixture should produce findings; the hardened fixture should pass the same
checks. This is a deliberately small test contract, not a full DAST scanner.

## Testing
`python3 -m pytest tests/ -q` — every pattern class detected, safe sample
clean, findings carry repro steps + fixes + indicative severity + limitations.

## Limitations
The static analyzer is regex/pattern-based and misses novel vulnerability
classes and data-flow issues. The dynamic lab tests only its bundled
in-process fixtures; it does not crawl or scan arbitrary websites, and its
synthetic authentication implementation is not production code.

## Future improvements
Taint-style data-flow tracing, additional local test contracts, markdown
report export and comparison walkthroughs for safe vs unsafe implementations.
