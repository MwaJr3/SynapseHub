# Portfolio architecture

## Independent applications

The portfolio uses a company-scoped monorepo layout in SynapseHub rather than a new top-level repository named python-cybersecurity-engineering-lab. The 20 applications are independently runnable directories under companies/velaqori/. Each has a standalone README, its own tests, and project-specific dependency declarations. CLI applications expose thin entry points over testable application logic; web applications separate their backend and frontend where appropriate.

## Progression

- **Beginner (1–5):** standard-library-first CLI and file/log processing; no unnecessary web framework or database.
- **Intermediate (6–12):** parsers, rule engines, bounded network adapters, explicit configuration and local persistence where useful.
- **Advanced (13–17):** normalized events, local storage, correlation/triage, evidence handling, authentication, isolated testing and provider adapters.
- **Expert (18–20):** platform collectors, explainable ML, bounded orchestration and historical reporting.

## Capstone boundary

SecOps Dash is the integration boundary. A module is invoked only after the operator enables it and authorizes a scope. CLI execution uses an argument vector (not shell strings), bounded runtime/output, JSON result normalization and explicit run states. The dashboard preserves source attribution and does not interpret failed or skipped work as a clean assessment. Selected integration is intentional; unrelated tools are not forced into the same process.

## Data contracts

Security findings should preserve project/source, category, title, severity, confidence, asset, redacted evidence, observation time, remediation and status where the source provides those fields. Source-specific details remain available; normalization must not erase provenance or convert a heuristic into a confirmed fact.

## Persistence

Use SQLite for local history and demonstrations when persistence is useful. Use parameterized SQL and UTC timestamps. PostgreSQL support is an adapter/deployment option for selected web products, not a requirement imposed on beginner tools.
