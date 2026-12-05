# Velaqori Python Cybersecurity Engineering Portfolio

Velaqori's cybersecurity portfolio is a progressive set of **20 independent Python applications** aligned to the Python Cybersecurity Engineering Lab master prompt. The projects remain separate catalogue builds or product directories; they are not collapsed into one application. The portfolio is indexed in the SynapseHub registry at the repository root.

## Project map

| # | Level | Master-prompt application | SynapseHub implementation | Entry point |
|---:|---|---|---|---|
| 1 | Beginner | Secure Password Generator | [PassForge](passforge/README.md) | CLI |
| 2 | Beginner | File Hashing and Integrity Checker | [HashCheck](hashcheck/README.md) | CLI |
| 3 | Beginner | Password Strength Analyzer | [PassMeter](passmeter/README.md) | CLI |
| 4 | Beginner | File Encryption and Decryption | [FileSeal](fileseal/README.md) | CLI |
| 5 | Beginner | Cybersecurity Log Analyzer | [SentinelLog](sentinellog/README.md) | Web + API |
| 6 | Intermediate | Phishing Email Analyzer | [PhishLens](phishlens/README.md) | Web + API; CLI companion |
| 7 | Intermediate | File Integrity Monitoring | [FileGuard](fileguard/README.md) | Web + API |
| 8 | Intermediate | Secret and API-Key Scanner | [SecretScan](secretscan/README.md) | CLI |
| 9 | Intermediate | Dependency Vulnerability Auditor | [DependSecure](dependsecure/README.md) | Web + API |
| 10 | Intermediate | HTTP Security Headers Checker | [HeaderCheck](headercheck/README.md) | CLI |
| 11 | Intermediate | Network Traffic Analyzer | [NetScope](netscope/README.md) | Web + API; CLI companion |
| 12 | Intermediate | Suspicious Login Detection | [LoginSense](loginsense/README.md) | CLI |
| 13 | Advanced | Mini SIEM | [SentinelCore](sentinelcore/README.md) | Web + API |
| 14 | Advanced | Digital Forensics Evidence Analyzer | [IncidentFlow CLI](incidentflow-cli/README.md) | CLI; IncidentFlow web companion |
| 15 | Advanced | Secure Login with MFA | [AuthGate](authgate/README.md) | Web + API |
| 16 | Advanced | Web Application Security Testing Lab | [SecWebLab](secweblab/README.md) | CLI / passive local lab |
| 17 | Advanced | Threat Intelligence Enrichment | [ThreatIntel Desk](threatintel-desk/README.md) | Web + API; CLI companion |
| 18 | Expert | Endpoint Security Monitoring | [HostWatch](hostwatch/README.md) | CLI |
| 19 | Expert | Phishing URL Detection Model | [URLShield](urlshield/README.md) | CLI |
| 20 | Expert | Security Automation Dashboard | [SecOps Dash](secops-dash/README.md) | Local dashboard + API |

The CLI companions (phishlens-cli, netscope-cli, incidentflow-cli, and threatintel-desk-cli) are independently runnable variants, not extra slots in the 20-project count. HashSight is an additional malware-file hash reputation product, not a substitute for Project 2's local JSON-manifest integrity checker.

## Engineering boundaries

- Each project owns its source, README, tests, configuration and dependency declarations. A project can be installed and exercised without importing private internals from its siblings.
- Beginner projects favour the Python standard library and a thin CLI. Later projects introduce APIs, persistence, adapters and interfaces only where useful.
- The capstone invokes selected sibling tools through explicit JSON/CLI contracts using argument arrays, bounded execution and configured path scopes; it does not import private implementation modules or use shell interpolation.
- Synthetic or sanitized inputs are used for tests and demonstrations. External lookups, live network activity and monitoring are opt-in and scoped.
- Findings are observations or heuristic signals, not proof of compromise. A failed or partial run is never reported as a clean result.

## Verify the portfolio

The GitHub Actions workflow [Python cybersecurity portfolio](../../.github/workflows/python-cybersecurity-lab.yml) runs the unit/integration suites for all 20 projects in isolated matrix jobs. Run an individual suite from its documented working directory:

~~~bash
# CLI projects: run from the project directory
python -m pip install -r requirements.txt
python -m pip install pytest httpx alembic
python -m pytest tests/ -q

# Full-stack projects: run from the backend directory
python -m pip install -r requirements.txt
python -m pip install pytest httpx alembic
python -m pytest tests/ -q
~~~

For the exact working directories, use the workflow matrix. Projects with a requirements-dev.txt use it in CI when present. Frontend/browser smoke tests are separate from these Python checks; a passing Python job is not evidence that the browser UI or a production deployment was tested.

## Portfolio-wide limitations

- Several applications are local-first demonstrations with simulated data and single-process or SQLite defaults. They are not automatically production-ready services.
- Some live integrations and scheduled collectors are intentionally disabled until configured and authorized.
- Model performance on synthetic training data does not establish real-world phishing detection performance.
- A local hash baseline does not prove the authenticity of acquisition or protect itself if an attacker can replace it.
- The capstone integrates a deliberately selected subset of modules; it is not a claim that every sibling tool is continuously running.

See the [master-prompt compliance matrix](docs/compliance-matrix.md), [architecture](docs/architecture.md), [security model](docs/security-model.md), [testing strategy](docs/testing-strategy.md), [roadmap](docs/development-roadmap.md), and [ADR 0001](docs/adr/0001-independent-projects.md).
