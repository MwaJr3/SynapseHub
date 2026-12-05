# Portfolio security model

## Trust boundaries

- User-provided files, logs, emails, URLs, packet captures, manifests and dependency files are untrusted input.
- Local files and directories are accessed only within an explicitly selected scope. Symbolic links, path traversal and filesystem errors require deliberate handling.
- External threat-intelligence providers are separate trust boundaries. Queries are opt-in, credentials remain server-side, and confidential/private indicators must not be disclosed without explicit authorization.
- Web and API applications enforce authentication and authorization on the server for every protected operation; hiding a UI control is not authorization.
- The capstone invokes selected tools as bounded subprocesses using argument arrays and explicit allowlisted roots.

## Safe defaults

- Offline/local analysis is preferred. Extracted email URLs are not visited, packet payloads are not exported, and collected evidence is not executed.
- HTTP targets require explicit allowlists, finite timeouts, TLS verification and bounded redirects.
- Monitoring is read-only and scoped. No automatic process termination, file deletion, account disabling or remediation.
- Passwords, tokens, private keys and complete suspected secrets must not appear in logs, reports or fixtures.
- Encryption uses maintained cryptographic libraries and authenticated encryption; no custom cipher implementations.
- Password-strength scores, detection rules, provider responses and ML predictions are qualified as heuristics or external claims, not proof.

## Operational limits

A local demo account, simulated dataset, passing test suite or clean scanner result does not make an application production-ready. Production use requires deployment-specific secret management, durable storage, backups, TLS, operational monitoring, access reviews, retention decisions and independent security assessment.
