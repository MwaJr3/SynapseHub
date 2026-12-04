# AuthGate — authentication & authorization dashboard (FastAPI + SQLite)

Cybersecurity catalogue **Project 15**.

## Overview
A demo identity dashboard implementing **strong password policy** (length,
character classes, common-password list, username-reuse rejection), **TOTP
MFA**, **failed-attempt lockout + rate limiting**, **role-based access**, and
**security headers**.

## Security engineering (tested)
- Passwords: **scrypt** (N=2^15, r=8, p=1), per-user salts, `hmac.compare_digest`; legacy PBKDF2 rows verify and are
  upgraded on next login. A dummy hash runs for unknown users so timing does not reveal account existence.
- **Generic sign-in errors**; lockout with expiry; per-IP and per-username rate limit (bounded, fails closed).
- **CSRF** token on every POST (session-bound after login, double-submit cookie before); login CSRF covered.
- **XSS**: all user data HTML-escaped; usernames validated (`[A-Za-z0-9_.-]{3,32}`).
- **MFA**: TOTP secrets **encrypted at rest** (Fernet; key from `AUTHGATE_SECRET_KEY` or a 0600 key file), each
  30 s step accepted once (**replay protection**), 8 single-use hashed **recovery codes**, enrolment secret is
  server-issued and tamper-proof (10 min TTL).
- **Sessions**: tokens stored as SHA-256 hashes, rotated on login, 30 min idle / 8 h absolute timeout, all other
  sessions revoked on password change. Cookies are `HttpOnly`, `SameSite=Strict`, `Secure` (set
  `AUTHGATE_INSECURE_COOKIES=1` for plain-http local dev).
- **Admin controls**: unlock, change role (cannot demote yourself/last admin), revoke sessions, issue one-time
  password-reset link (hashed, 30 min, single use). Password change requires the current password.
- **Audit log** of auth events (never stores secrets), shown on the admin page.
- Headers: CSP `default-src 'none'`, frame-ancestors none, nosniff, no-referrer, COOP, Permissions-Policy, no-store;
  HSTS with `AUTHGATE_HSTS=1` behind HTTPS.

## Run
```bash
uvicorn app.main:app --port 8016     # http://localhost:8016
```

## Testing
`python3 -m pytest tests/ -q` — policy rejections, hash round-trip, generic
errors, lockout, MFA gates, role 403s, headers, session invalidation.

## Limitations
Single-process demo (rate limiter in memory, SQLite). Reset links are shown to an admin rather than emailed.
