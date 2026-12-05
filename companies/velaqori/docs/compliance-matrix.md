# Master-prompt compliance matrix

**Scope:** Velaqori's 20 Python cybersecurity applications in SynapseHub.  
**Audit baseline:** branch feat/python-cybersecurity-lab-compliance.  
**Status vocabulary:** Implemented = a matching runnable project exists; Enhanced = a prompt gap was addressed in this branch; Partial = core application exists but one or more stated acceptance criteria remain narrower than the master prompt.

## Project-by-project review

| # | Project | Status | Evidence / remaining qualification |
|---:|---|---|---|
| 1 | PassForge | Implemented | Independent secure-randomness CLI, tests and README. Tkinter is an optional extension, not required for the core CLI. |
| 2 | HashCheck | Enhanced | Added this branch: streaming SHA-256, batch hashing, versioned JSON manifests, changed/missing/new/inaccessible states, atomic no-overwrite manifest creation, tests and synthetic evidence. Protect the trusted baseline separately. |
| 3 | PassMeter | Implemented | Local password-quality analysis and actionable guidance; it does not establish whether a password appears in every breach corpus. |
| 4 | FileSeal | Implemented | Authenticated encryption through a maintained library; key loss remains unrecoverable and large-file behavior is bounded by its documented format. |
| 5 | SentinelLog | Implemented | Log parsing, analysis and reporting; CI exposed an empty malformed-record fixture, now populated with synthetic malformed lines. |
| 6 | PhishLens | Implemented | Saved-email analysis and defanged URL reporting; extracted URLs are not automatically visited. |
| 7 | FileGuard | Implemented | Explicit-scope baseline monitoring; it does not automatically repair or delete changed files. |
| 8 | SecretScan | Implemented | Scoped scanning, candidate matches and redacted reporting; matches are not proof of valid credentials. |
| 9 | DependSecure | Implemented | Uses the established pip-audit engine; a failed audit must remain distinct from a clean audit. |
| 10 | HeaderCheck | Implemented | Explicitly scoped HTTP header checks with bounded requests and report output. |
| 11 | NetScope | Implemented | Offline packet-capture analysis is the default; live capture remains opt-in and authorized. |
| 12 | LoginSense | Implemented | Authentication-event normalization and explainable heuristic risk scoring; incomplete location data is not treated as proof. |
| 13 | SentinelCore | Enhanced | Added cross-source correlation using a shared source indicator, distinct source names and a documented 30-minute window. This is heuristic correlation; configurable window/minimum-source fields and a normalized confidence field remain future hardening. |
| 14 | IncidentFlow CLI | Enhanced | Added bounded, read-only filename, notes and supported plain-text content search with line numbers. PDF/Office extraction and signed manifests remain future extensions. |
| 15 | AuthGate | Implemented | Registration, secure password handling, TOTP MFA, recovery and server-side authorization are covered by its project tests; production deployment still needs independent review. |
| 16 | SecWebLab | Enhanced | Added vulnerable and hardened in-process FastAPI fixtures covering authorization, input validation, generic auth errors, security headers and audit logging. It does not scan arbitrary websites or provide a general-purpose DAST crawler. |
| 17 | ThreatIntel Desk | Implemented | Indicator validation, provider adapters and provenance are available; external queries remain opt-in and must not receive confidential indicators by default. |
| 18 | HostWatch | Implemented | Explicit-scope endpoint observations and explainable alerts; unsupported OS features degrade gracefully and no automatic destructive remediation is performed. |
| 19 | URLShield | Implemented with a data limitation | Offline feature extraction and model evaluation are present. The dataset is synthetic, not a representative real-world phishing corpus; provenance, generation date, collection-period status and license context are now documented in data/. |
| 20 | SecOps Dash | Enhanced / Partial | Added a HashCheck manifest-verification adapter. Current selected integrations are HashCheck, SecretScan, LoginSense, HostWatch and HeaderCheck. The master prompt's broader list also names dependency auditing, general log analysis, network capture and threat-intelligence enrichment; those are not all wired into the capstone yet. |

## Portfolio-level compliance

- **Independent projects:** the 20 projects remain separate directories with standalone READMEs, tests and dependency declarations. Seven full-stack Python backends now also have backend-level pyproject metadata.
- **Repository layout:** the collection is hosted under companies/velaqori/ inside the wider SynapseHub monorepo. It is not a separate repository with the exact top-level python-cybersecurity-engineering-lab name and projects/ layout. The ADR records this deliberate adaptation.
- **Documentation:** the portfolio index, architecture, security model, testing strategy, roadmap, glossary, ADR and this matrix are present.
- **CI:** a dedicated matrix runs compile checks and pytest for all 20 project working directories, then runs pip-audit against each declared dependency set. Shared test/audit tool versions are pinned.
- **Registry:** HashCheck is registered as a catalogue build. The generated registry consistency check passed after refreshing stale SecOps Dash frontend metadata.
- **Security posture:** tests and synthetic data do not establish production readiness. Live providers, public-target checks, platform monitoring and deployment hardening remain explicitly scoped and opt-in.

## Verification status

An earlier completed Python matrix ran all 20 project test jobs successfully before the later targeted enhancements to IncidentFlow, SentinelCore, SecWebLab and SecOps Dash. The latest branch run must complete before those new tests and the new per-project pip-audit checks can be marked verified. A queued, cancelled or failed run is not a passing result.

The existing cross-application frontend smoke and Playwright workflows are separately failing at the shared company-workspace `npm ci` step. The `companies/package-lock.json` on base branch `Dev` is malformed JSON (missing delimiters in several dependency entries). This is outside the 20 Python applications and was not modified in this PR; it remains a repository-level frontend CI blocker.

## Remaining work before claiming full master-prompt compliance

1. Complete the latest 20-project Python matrix and resolve every test or dependency-audit failure.
2. Expand SecOps Dash's selected adapters if the requirement is interpreted as requiring all ten named integration categories rather than a justified subset.
3. Add configurable correlation thresholds and normalized confidence to SentinelCore.
4. Add format-specific evidence text extraction and stronger acquisition/manifest provenance to IncidentFlow where required.
5. Decide whether SecWebLab needs a separate isolated vulnerable training service and general target adapter beyond its in-process fixtures.
6. Evaluate URLShield on a properly licensed, documented real-world dataset before making operational performance claims.
7. Complete browser-level testing for every project that ships a frontend, then perform an independent security review.

Do not mark the portfolio fully compliant solely because directories exist or CI passes. The remaining scope above is material to the master prompt.
