# HeaderCheck — HTTP Security Headers Checker

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 10 (Intermediate)**

HeaderCheck evaluates HTTP/HTTPS response headers (`Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options` / `frame-ancestors`, `Referrer-Policy`, `Permissions-Policy`, and server version banners) from saved response fixtures by default—or against explicitly allowlisted targets with strict timeouts and TLS verification.

## 2. Real-World Security Problem
Misconfigured browser security headers leave web applications exposed to clickjacking, MIME confusion, protocol downgrade, and cross-origin referrer leakage, while unguided scanners either probe unauthorized third-party hosts or report noisy one-size-fits-all severities on JSON APIs.

## 3. Learning Objectives
- Normalize case-insensitive HTTP header maps and redirect chains.
- Enforce an explicit target allowlist (`app/targets.py`) before any live network request.
- Provide architecture-aware explanations distinguishing browser HTML apps from pure APIs.

## 4. Threat Model and Trust Boundaries
- **Untrusted input:** Saved HTTP response JSON fixtures or HTTP headers from an explicitly allowlisted target.
- **Mitigations:** Offline fixture analysis by default, strict `assert_allowed` host allowlist for opt-in live checks, finite socket timeouts, verified TLS certificates, and zero crawling or payload injection.

## 5. Architecture Overview
```text
app/cli.py -> app/targets.py (allowlist enforcement)
           -> app/evaluator.py (HSTS, CSP, nosniff, framing, Referrer-Policy, Permissions-Policy, Server banner)
           -> JSON / text report
```

## 6. Feature List
- Offline inspection of saved response dumps (`data/example_response.json`, `data/strong_response.json`).
- Opt-in allowlisted live header retrieval with redirect chain capture and TLS verification.
- Context-aware remediation guidance explaining trade-offs (e.g., `HSTS preload`, CSP `'unsafe-inline'`).

## 7. Safety and Ethical Use Notes
- Never scan external websites without explicit written authorization and an explicit entry in your local allowlist file.
- HeaderCheck sends only passive `HEAD`/`GET` requests when live mode is enabled and never performs fuzzing or crawling.

## 8. Tech Stack
- **Runtime:** Python 3.11+ standard library (`urllib.request`, `ssl`, `json`, `argparse`).
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/headercheck/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/
├── data/ (example_response.json, strong_response.json)
└── tests/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/headercheck
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
Offline by default; see `.env.example` for optional allowlist configuration notes.

## 12. Usage Examples
```bash
python3 -m app.cli data/example_response.json
python3 -m app.cli data/strong_response.json --json
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "url": "https://app.example.test/",
  "findings": [
    {"id": "missing-csp", "severity": "medium", "title": "Content-Security-Policy header missing"}
  ]
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/headercheck
python -m pytest tests/ -v
```
Covers missing headers, weak HSTS `max-age`, server version disclosure, clean hardened fixtures, malformed JSON handling, and allowlist refusal.

## 15. Known Limitations
- Evaluates response headers only; does not parse HTML meta-CSP tags or execute JavaScript.
- Missing browser headers on non-HTML machine-to-machine APIs may be lower priority depending on deployment context.

## 16. Future Improvements
- Full CSP directive parser flagging wildcard script sources and missing `object-src`.
- Cookie attribute (`Secure`, `HttpOnly`, `SameSite`) inspection.
