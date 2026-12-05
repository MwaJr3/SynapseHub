# NetScope CLI — Standalone Offline PCAP Metadata Analyzer

## 1. Project Title and Summary
**CLI Companion to Project 11 (`NetScope`)**

Dependency-free stdlib CLI that parses saved `libpcap` files, summarizes L3/L4 flows and per-minute volume anomalies, redacts IPs on request, and never inspects payloads.

## 2. Real-World Security Problem
Quick offline triage of `.pcap` files on isolated workstations without installing heavy native dissectors or exposing packet payloads.

## 3. Learning Objectives
- Binary `libpcap` struct unpacking, flow aggregation, and deterministic IP pseudonymization.

## 4. Threat Model and Trust Boundaries
- **Untrusted input:** Binary `.pcap` files.
- **Mitigations:** Strict header length checks, malformed-packet counting, zero payload export, and `--redact` pseudonymization.

## 5. Architecture Overview
```text
app/cli.py -> app/pcap.py -> app/analysis.py -> app/report.py
```

## 6. Feature List
- Ethernet/IPv4/TCP/UDP/ICMP summary, top talkers, per-minute volume spike detection, and `--redact` JSON export.

## 7. Safety and Ethical Use Notes
- Offline saved captures only; volume heuristics are review prompts, not proof of attack.

## 8. Tech Stack
- **Runtime:** Python 3.11+ standard library (`struct`, `hashlib`, `json`).
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/netscope-cli/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/
└── tests/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/netscope-cli
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
CLI flags `--threshold`, `--redact`, and `--json`.

## 12. Usage Examples
```bash
python3 -m app.cli capture.pcap --threshold 120 --redact --json /tmp/out.json
```

## 13. Sample Inputs and Expected Outputs
JSON summary with `packets`, `bytes_total`, `by_protocol`, `top_sources`, `anomalies`, and payload-exclusion disclaimer.

## 14. Testing and Verification
```bash
cd companies/velaqori/netscope-cli && python -m pytest tests/ -v
```

## 15. Known Limitations
- Classic `libpcap` IPv4 only.

## 16. Future Improvements
- `pcapng` reader.
