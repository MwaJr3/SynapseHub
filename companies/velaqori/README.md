# Velaqori Python Cybersecurity Engineering Portfolio

Velaqori's cybersecurity portfolio is a progressive collection of **20 independent Python applications** engineered to satisfy the Python Cybersecurity Engineering Lab specification while preserving SynapseHub's multi-company monorepo structure. Every project is independently runnable, packaged with `pyproject.toml` and pinned `requirements.txt`, documented with a standalone 16-section `README.md`, and verified by automated unit, integration, and security/negative tests.

## Project Map (1–20)

| # | Level | Master-Prompt Application | SynapseHub Implementation | Entry Point |
|---:|---|---|---|---|
| 1 | Beginner | Secure Password Generator | [PassForge](passforge/README.md) | CLI (`app.cli`) |
| 2 | Beginner | File Hashing and Integrity Checker | [HashCheck](hashcheck/README.md) | CLI (`app.cli`) |
| 3 | Beginner | Password Strength Analyzer | [PassMeter](passmeter/README.md) | CLI (`app.cli`) |
| 4 | Beginner | File Encryption and Decryption Tool | [FileSeal](fileseal/README.md) | CLI (`app.cli`) |
| 5 | Beginner | Cybersecurity Log Analyzer | [SentinelLog](sentinellog/README.md) | CLI (`app.cli`) + Web/API |
| 6 | Intermediate | Phishing Email Analyzer | [PhishLens](phishlens/README.md) | Web/API + [CLI companion](phishlens-cli/README.md) |
| 7 | Intermediate | File Integrity Monitoring System | [FileGuard](fileguard/README.md) | CLI (`app.cli`) + Web/API |
| 8 | Intermediate | Secret and API-Key Scanner | [SecretScan](secretscan/README.md) | CLI (`app.cli`) |
| 9 | Intermediate | Python Dependency Vulnerability Auditor | [DependSecure](dependsecure/README.md) | CLI (`app.cli`) + Web/API |
| 10 | Intermediate | HTTP Security Headers Checker | [HeaderCheck](headercheck/README.md) | CLI (`app.cli`) |
| 11 | Intermediate | Network Traffic Analyzer | [NetScope](netscope/README.md) | Web/API + [CLI companion](netscope-cli/README.md) |
| 12 | Intermediate | Suspicious Login Detection System | [LoginSense](loginsense/README.md) | CLI (`app.cli`) |
| 13 | Advanced | Mini SIEM | [SentinelCore](sentinelcore/README.md) | Web/API (`:8006` / `:5179`) |
| 14 | Advanced | Digital Forensics Evidence Analyzer | [IncidentFlow CLI](incidentflow-cli/README.md) | CLI + [IncidentFlow Web](incidentflow/README.md) |
| 15 | Advanced | Secure Login System with MFA | [AuthGate](authgate/README.md) | Web/API (`:8016`) |
| 16 | Advanced | Web Application Security Testing Lab | [SecWebLab](secweblab/README.md) | CLI + Isolated In-Process Lab |
| 17 | Advanced | Threat Intelligence Lookup & Enrichment | [ThreatIntel Desk](threatintel-desk/README.md) | Web/API + [CLI companion](threatintel-desk-cli/README.md) |
| 18 | Expert | Endpoint Security Monitoring System | [HostWatch](hostwatch/README.md) | CLI + SQLite History |
| 19 | Expert | Phishing URL Detection Model | [URLShield](urlshield/README.md) | CLI + CC-BY-4.0 Benchmark |
| 20 | Expert | Python Security Automation Dashboard | [SecOps Dash](secops-dash/README.md) | Capstone API + UI (`:8020` / `:5328`) |

## Core Engineering & Safety Principles

1. **Strict Project Independence:** Every project owns its code, tests, `.env.example`, `pyproject.toml`, `requirements.txt`, and 16-section `README.md`. No project imports private modules from another project.
2. **Decoupled Capstone Integration (`SecOps Dash`):** Project 20 integrates 11 sibling modules across all 10 Master-Prompt capability areas (`hashcheck`, `fileguard`, `secretscan`, `dependsecure`, `sentinellog`, `loginsense`, `headercheck`, `netscope`, `threatintel`, `hostwatch`, `incidentflow`) solely via `subprocess.Popen` argument arrays (`shell=False`), explicit `allowed_roots` scope checks, hard timeouts, and normalized JSON contracts.
3. **Failed Is Never Clean:** Across `DependSecure`, `ThreatIntel Desk`, `SentinelLog`, `LoginSense`, and `SecOps Dash`, tool errors, timeouts, unparsed inputs, and missing feed data are reported as `failed`, `unavailable`, or `partial`—never as `clean`.
4. **Defensive & Authorized Scope Only:** All tools operate offline/read-only by default, redact secrets in reports, refuse unauthorized external targets, and perform zero automatic destructive containment.

## Portfolio Verification

```bash
# 1. Validate all 20 project structures, 16-section READMEs, provenance, and Git hygiene
python3 companies/velaqori/scripts/validate_portfolio.py

# 2. Scan the portfolio source code for accidental secrets using Project 8 (SecretScan)
cd companies/velaqori/secretscan && python3 -m app.cli .. --exclude tests --exclude e2e --fail-on-findings
```

Individual Python suites and `pip-audit` dependency checks run per project in [`.github/workflows/python-cybersecurity-lab.yml`](../../.github/workflows/python-cybersecurity-lab.yml).

## Portfolio Documentation

- [Compliance Matrix](docs/compliance-matrix.md)
- [Architecture Overview](docs/architecture.md)
- [Security Model & Trust Boundaries](docs/security-model.md)
- [Testing Strategy](docs/testing-strategy.md)
- [Development Roadmap](docs/development-roadmap.md)
- [Glossary](docs/glossary.md)
- [ADR 0001 — Independent Projects inside SynapseHub](docs/adr/0001-independent-projects.md)
