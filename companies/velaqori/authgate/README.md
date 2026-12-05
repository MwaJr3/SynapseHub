# AuthGate — Secure Login System with TOTP MFA and RBAC

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 15 (Advanced)**

AuthGate is a defensive authentication and authorization reference application (FastAPI + SQLite) implementing **scrypt** password hashing, constant-time verification with dummy-hash timing equalization, **TOTP MFA** (encrypted at rest via Fernet + replay protection + 8 hashed single-use recovery codes), per-IP/per-account rate limiting and lockout, session rotation, CSRF tokens, RBAC, security headers, and non-secret security audit logging.

## 2. Real-World Security Problem
Broken authentication and session management remain top web application failure modes—spanning weak password hashing, timing user enumeration, unencrypted MFA secrets, TOTP replay within 30-second windows, missing CSRF tokens on login/MFA forms, and client-only role checks.

## 3. Learning Objectives
- Implement memory-hard `scrypt` password hashing with transparent legacy upgrade and dummy-hash user-enumeration resistance.
- Encrypt TOTP secrets at rest (`Fernet`), block TOTP step replay, and hash single-use recovery codes.
- Enforce session rotation on privilege/auth state change, idle + absolute session expiry, CSRF tokens, RBAC (`403`), and strict CSP/security headers.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** Password hashes, TOTP secrets, session tokens, role assignments, and audit events.
- **Trust boundary:** Untrusted HTTP requests, cookies, and form submissions.
- **Mitigations:** `scrypt` (`N=2^15, r=8, p=1`), `hmac.compare_digest`, SHA-256 hashed session tokens in DB, `HttpOnly; SameSite=Strict; Secure` cookies, double-submit + session-bound CSRF tokens, Fernet-encrypted TOTP secrets (`AUTHGATE_SECRET_KEY` or `0600` runtime keyfile, never committed to Git), HTML escaping, and strict CSP.

## 5. Architecture Overview
```text
app/main.py (FastAPI routes, CSRF, headers, rate limit) -> app/auth.py (scrypt, policy, TOTP, recovery)
                                                        -> app/store.py (SQLite, Fernet key management, audit log)
```

## 6. Feature List
- Registration with password policy enforcement (length, complexity, weak-list, username-substring rejection).
- Login with generic failure messages, dummy-hash timing mitigation, rate limiting, and temporary lockout.
- TOTP MFA enrollment, 30-second step replay rejection, and 8 single-use hashed recovery codes.
- Session rotation on login, 30-min idle / 8-hour absolute timeout, and full session revocation on password change.
- Admin console for account unlock, role management (protecting last admin), one-time reset tokens, and secret-free audit logs.

## 7. Safety and Ethical Use Notes
- Reference educational implementation; never commit `.db` or `.db.key` files (enforced via `.gitignore`).
- Before exposing any authentication service publicly, conduct independent security review, TLS termination, and shared Redis/PostgreSQL state backing.

## 8. Tech Stack
- **Runtime:** Python 3.11+, FastAPI, `cryptography` (Fernet/scrypt), `uvicorn`, SQLite.
- **Testing:** `pytest` + `httpx` (`TestClient`).

## 9. Project Structure
```text
companies/velaqori/authgate/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/ (main.py, auth.py, store.py, ...)
└── tests/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/authgate
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
See `.env.example`: `AUTHGATE_SECRET_KEY` (Fernet key), `AUTHGATE_DB_PATH`, `AUTHGATE_INSECURE_COOKIES=1` (plain HTTP localhost dev only), `AUTHGATE_HSTS=1`.

## 12. Usage Examples
```bash
cd companies/velaqori/authgate
AUTHGATE_INSECURE_COOKIES=1 python3 -m uvicorn app.main:app --port 8016
```

## 13. Sample Inputs and Expected Outputs
HTTP responses include `Content-Security-Policy: default-src 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `Cache-Control: no-store`, while audit events record `login.failed`, `mfa.verified`, `role.changed` without plaintext secrets.

## 14. Testing and Verification
```bash
cd companies/velaqori/authgate
python -m pytest tests/ -v
```
Covers password policy, scrypt round-trip, generic auth errors, lockout/rate-limit, TOTP enrollment/replay/recovery codes, CSRF, RBAC `403`, session invalidation, and security headers.

## 15. Known Limitations
- In-memory rate limiter and local SQLite DB apply to single-process execution.
- Password reset links are displayed to administrators locally rather than sent over SMTP.

## 16. Future Improvements
- WebAuthn / Passkey (FIDO2) second-factor registration.
- PostgreSQL + Redis multi-worker session/rate-limit store.
