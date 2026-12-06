# SecWebLab — security code-review lab (CLI)

Cybersecurity catalogue **Project 16**.

## Overview
A training lab containing **deliberately insecure code/markup samples** with a
passive analyzer that produces findings with evidence, **reproduction steps
for local labs only**, candidate fixes, and explicit limitations.

## Honesty & ethics (enforced + tested)
- Analysis is **passive** — no execution, no exploitation, no traffic.
- Findings are **discussion starting points, NOT proof** of exploitability;
  severity labels are **indicative estimates**.
- **Absence of findings is NOT proof of safety** (stated in every report).
- All samples are in-repo; the tool is for reviewing **your own code** in
  local labs only.

## Live lab (isolated training app + repeatable tests)
```bash
python3 -m app.cli lab verify                       # vulnerable build FAILS 7 checks, fixed build PASSES the same 7
python3 -m app.cli lab serve --mode vulnerable      # 127.0.0.1:8099, in-memory, fictional data (Ctrl-C to stop)
python3 -m app.cli lab test --target http://127.0.0.1:8099 --json
```
- Checks: output encoding, login enumeration, lockout, admin authorization, error leakage, security headers,
  security logging. Each links expected behaviour, harmless reproduction conditions, severity rationale, fix and a
  regression test (`tests/test_lab.py::test_check_matrix[<id>]`).
- **Safety:** loopback targets only; anything else needs an exact `--allow-target host:port`. Redirects are never
  followed, nothing is crawled, and the vulnerable app refuses to bind anywhere but 127.0.0.1.
- **Honest results:** `pass` / `fail` / `error` / `skipped`. A check that cannot observe its behaviour on a target
  (no echo endpoint, not the training app, unreachable) is `skipped`/`error`, never `pass`. Exit 0 all pass, 1 any
  fail, 2 any error or refused target.
- **Reset:** `POST /_lab/reset` or restart the process (all state is in memory).
- Optional: a separate deliberately vulnerable target (e.g. OWASP WebGoat) can be tested via `--allow-target`.

## Coverage of the passive scanner (deliberately small)
DOM-XSS indicators in markup; `eval`/`exec`; unsafe `pickle`; `subprocess
shell=True`. Each maps to an OWASP Top 10 (2021) style class label.

## Usage
```bash
python3 -m app.cli data/                 # scan all lab samples
python3 -m app.cli data/sample_unsafe.py --json
```

## Testing
`python3 -m pytest tests/ -q` — every pattern class detected, safe sample
clean, findings carry repro steps + fixes + indicative severity + limitations.

## Limitations
Regex/pattern-based; misses novel vulnerability classes entirely; no data-flow
analysis.

## Future improvements
Taint-style data-flow tracing, markdown report export, comparison walkthroughs
(safe vs unsafe implementation).
