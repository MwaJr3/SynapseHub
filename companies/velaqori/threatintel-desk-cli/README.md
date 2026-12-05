# ThreatIntel Desk CLI — Standalone Indicator Lookup and Enrichment

## 1. Project Title and Summary
**CLI Companion to Project 17 (`ThreatIntel Desk`)**

Offline-first stdlib CLI for validating IPs, domains, URLs, and hashes, enriching against local JSON datasets (or opt-in HTTP providers), caching with timestamps, and exporting consolidated reports.

## 2. Real-World Security Problem
Analysts need scriptable, privacy-preserving IOC enrichment on the command line without leaking RFC 1918 addresses or conflating missing feed data with safety.

## 3. Learning Objectives
- Strict IOC parsing, provider abstraction, provenance caching, and private-indicator egress blocking.

## 4. Threat Model and Trust Boundaries
- **Mitigations:** External HTTP lookups disabled unless `--external` + `TI_PROVIDER_URL` are set; private/loopback indicators refused externally; `--no-cache` read-only mode.

## 5. Architecture Overview
```text
app/cli.py -> app/indicators.py -> app/providers.py -> app/cache.py -> app/report.py
```

## 6. Feature List
- Positional indicators or `--file <path>`, `--no-cache`, `--external`, and `--json` consolidated output.

## 7. Safety and Ethical Use Notes
- Third-party feed hits are unverified enrichment, and `no-data` is never a clearance.

## 8. Tech Stack
- **Runtime:** Python 3.11+ standard library.
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/threatintel-desk-cli/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/
├── data/synthetic_intel.json
└── tests/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/threatintel-desk-cli && python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
See `.env.example` (`TI_PROVIDER_URL`, `TI_PROVIDER_KEY`).

## 12. Usage Examples
```bash
python3 -m app.cli --file iocs.txt --no-cache --json
```

## 13. Sample Inputs and Expected Outputs
JSON report with `indicators`, per-provider `retrieved_at`, `consensus`, and provenance disclaimer.

## 14. Testing and Verification
```bash
cd companies/velaqori/threatintel-desk-cli && python -m pytest tests/ -v --cov=app
```
7 tests (82% coverage).

## 15. Known Limitations
- Bundled feed is synthetic.

## 16. Future Improvements
- Cache TTL pruning.
