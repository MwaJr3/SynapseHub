# ThreatIntel Desk — Threat Intelligence Lookup and Enrichment (Web + CLI)

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 17 (Advanced)**

ThreatIntel Desk validates and canonicalizes IOCs (IPv4/IPv6, domains, URLs, MD5/SHA-1/SHA-256 hashes), queries local offline datasets by default (with opt-in adapter support for external HTTP reputation APIs), caches responses with timestamps and source provenance, refuses private/internal IP leakage, and consolidates multi-source verdicts while keeping `unavailable` and `no-data` explicitly distinct from `clean`.

## 2. Real-World Security Problem
Analysts pasting internal IPs or sensitive URLs into public reputation portals accidentally leak confidential infrastructure, and naive enrichment scripts treat 'not found in feed' as 'safe'.

## 3. Learning Objectives
- Validate and normalize heterogeneous IOC types before enrichment.
- Implement clean provider interfaces (`LocalDatasetProvider`, `HttpReputationProvider`) with provenance-preserving local caching.
- Block RFC 1918 / loopback / localhost indicators from external transmission.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** Confidentiality of internal indicators and accuracy of provenance metadata.
- **Mitigations:** Offline local dataset by default; `--external` requires explicit `TI_PROVIDER_URL`; private/loopback IPs and `localhost` URLs raise `ProviderError` before any outbound HTTP call; API keys read from env vars only.

## 5. Architecture Overview
```text
CLI companion: companies/velaqori/threatintel-desk-cli/app/{indicators,providers,cache,report,cli}.py
Web platform:  frontend (React) -> backend/app/main.py -> indicator canonicalization, feed merge & triage -> SQLite
```

## 6. Feature List
- Strict IOC parser (`ip`, `domain`, `url`, `hash-md5`, `hash-sha256`).
- Batch indicator file enrichment (`--file indicators.txt --no-cache --json`) integrated with `SecOps Dash`.
- Provenance-tracked caching (`retrieved_at`, `provider`, `cached`).
- Honest consensus engine distinguishing `reported-malicious (unverified)`, `inconclusive (no data — not a clearance)`, and `unavailable`.

## 7. Safety and Ethical Use Notes
- Never upload raw sensitive files to third-party threat feeds; enrich hashes or public indicators only when authorized.
- Third-party threat feeds contain false positives (shared CDNs, recycled IPs) and are **unverified context, never proof**.

## 8. Tech Stack
- **CLI:** Python 3.11+ standard library only.
- **Web Backend:** FastAPI, SQLAlchemy, Alembic.
- **Frontend:** React, TypeScript, Vite.

## 9. Project Structure
```text
companies/velaqori/threatintel-desk/
├── .env.example
├── backend/ (app/, alembic/, tests/, pyproject.toml, requirements.txt)
└── frontend/
companies/velaqori/threatintel-desk-cli/ (standalone stdlib CLI + tests)
```

## 10. Installation and Setup
```bash
cd companies/velaqori/threatintel-desk/backend
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
See `.env.example`: optional `TI_PROVIDER_URL` and `TI_PROVIDER_KEY` (used only when `--external` is explicitly passed).

## 12. Usage Examples
```bash
# Standalone CLI
cd companies/velaqori/threatintel-desk-cli
python3 -m app.cli 203.0.113.66 evil-demo.example --json
python3 -m app.cli --file indicators.txt --no-cache --json

# Web Backend
cd ../threatintel-desk/backend
python3 -m uvicorn app.main:app --port 8018
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "indicator": "203.0.113.66",
  "consensus": "reported-malicious by at least one source (unverified)",
  "disclaimer": "A provider response is unverified third-party information, not conclusive proof..."
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/threatintel-desk/backend && python -m pytest tests/ -v
cd ../../threatintel-desk-cli && python -m pytest tests/ -v --cov=app
```
Covers IOC validation, local lookup, cache provenance, private-IP external refusal, unavailable provider handling, and `--file` batch enrichment.

## 15. Known Limitations
- Bundled dataset (`synthetic_intel.json`) contains synthetic RFC 5737 / `.example` indicators only.
- Does not perform active DNS or WHOIS probing.

## 16. Future Improvements
- STIX 2.1 bundle import/export.
- Per-provider token-bucket rate limiting and TTL cache expiration.
