# NetScope — Offline Network Traffic Analyzer (Web + CLI)

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 11 (Intermediate)**

NetScope analyzes saved `libpcap` packet captures offline—parsing Ethernet, IPv4, TCP, UDP, and ICMP headers to summarize protocol distributions, top source/destination talkers, per-minute packet rates, and configurable volume anomalies while **never inspecting or exporting packet payloads** and pseudonymizing IP addresses by default.

## 2. Real-World Security Problem
Full packet captures often contain sensitive credentials or personal data inside payloads, and live promiscuous sniffing requires elevated privileges. Analysts need safe, offline header-level flow summaries and capture-to-capture comparisons without exposing application payloads.

## 3. Learning Objectives
- Parse binary `libpcap` global/packet headers safely using Python `struct` with strict bounds checks.
- Summarize protocol distributions, top talkers, malformed frame counts, and per-minute rate spikes.
- Pseudonymize IP addresses deterministically (`host-<hash>`) for shareable reports.

## 4. Threat Model and Trust Boundaries
- **Untrusted input:** Uploaded or local `.pcap` binary files (potentially truncated, fuzz-corrupted, or carrying sensitive payloads).
- **Mitigations:** Offline file parsing only (no raw sockets or live capture), zero payload extraction (tested with planted payload markers), bounded upload sizes, deterministic IP redaction, and explicit heuristic disclaimers.

## 5. Architecture Overview
```text
CLI companion: companies/velaqori/netscope-cli/app/{pcap,analysis,report,cli}.py
Web platform:  frontend (React) -> backend/app/main.py -> engine/{pcap,analysis,report}.py -> SQLite
```

## 6. Feature List
- Dependency-free `libpcap` binary parser (`Ethernet` + `IPv4` + `TCP`/`UDP`/`ICMP`).
- Protocol distribution, top source/destination talkers, per-minute timelines, and malformed packet counters.
- Configurable packets-per-minute volume spike heuristics.
- Capture-to-capture diffing in the web UI and `--redact` IP pseudonymization in CLI/JSON exports.

## 7. Safety and Ethical Use Notes
- Analyze only captures collected from networks you own or are explicitly authorized to monitor.
- High packet volume is a review heuristic (e.g., backups or media transfers), never proof of a DDoS or exfiltration attack.

## 8. Tech Stack
- **CLI Engine:** Python 3.11+ standard library (`struct`, `hashlib`, `json`).
- **Web Backend:** FastAPI, SQLAlchemy, Alembic.
- **Frontend:** React, TypeScript, Vite.

## 9. Project Structure
```text
companies/velaqori/netscope/
├── .env.example
├── backend/ (app/, alembic/, tests/, pyproject.toml, requirements.txt)
└── frontend/
companies/velaqori/netscope-cli/ (standalone stdlib CLI + tests)
```

## 10. Installation and Setup
```bash
cd companies/velaqori/netscope/backend
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
See `.env.example` (`DATABASE_URL`, inline vs background worker byte threshold).

## 12. Usage Examples
```bash
# Standalone CLI
cd companies/velaqori/netscope-cli
python3 -m app.cli sample.pcap --redact --json /tmp/pcap-report.json

# Web Backend
cd ../netscope/backend
python3 -m uvicorn app.main:app --port 8016
```

## 13. Sample Inputs and Expected Outputs
```json
{
  "packets": 10,
  "by_protocol": {"tcp": 7, "icmp": 3},
  "malformed_packets": 0,
  "anomalies": [],
  "disclaimer": "Metadata analysis only — packet payloads are never inspected or exported."
}
```

## 14. Testing and Verification
```bash
cd companies/velaqori/netscope/backend && python -m pytest tests/ -v
cd ../../netscope-cli && python -m pytest tests/ -v
```
Covers TCP/UDP/ICMP header parsing, malformed/truncated PCAP handling, payload non-export proof, deterministic IP pseudonymization, and capture comparison.

## 15. Known Limitations
- Classic `libpcap` (`0xa1b2c3d4`) Ethernet/IPv4 captures only; `pcapng` and IPv6 extension chains are out of scope.
- Offline file analysis only; no live NIC capture.

## 16. Future Improvements
- `pcapng` section-block support and IPv6 header summaries.
- SYN-without-ACK half-open flow ratio heuristics.
