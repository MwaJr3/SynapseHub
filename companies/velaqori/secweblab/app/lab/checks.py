"""Security test definitions: expected behaviour, harmless probe, assertion, and finding metadata.

Probes are non-destructive: a non-script marker for reflection, a handful of wrong logins against a fictional
account, and plain GETs. Separate from request handling (target.py) and reporting (runner.py).
"""
from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Callable
from urllib.parse import urlencode

from .target import Response, Target, request

PROBE = "<x-secweblab-probe>"


class Skip(Exception):
    """The target cannot be assessed by this check (e.g. no lab control endpoint) — NOT a pass."""


@dataclass(frozen=True)
class Check:
    id: str
    title: str
    owasp: str
    expected: str                  # the security behaviour that must hold
    severity: str                  # indicative
    rationale: str
    conditions: str                # reproduction conditions
    fix: str
    run: Callable[[Target], tuple[bool, str]]   # -> (passed, observation)


def _login(t: Target, user: str, pw: str) -> Response:
    return request(t, "POST", "/login", urlencode({"user": user, "password": pw}).encode(),
                   {"Content-Type": "application/x-www-form-urlencoded"})


def _reset(t: Target) -> None:
    """Only the training app answers this exactly. Any other target (or one that answers 200 to everything)
    is skipped: state-dependent checks must not guess."""
    r = request(t, "POST", "/_lab/reset")
    log = request(t, "GET", "/_lab/audit-log")
    try:
        is_list = isinstance(json.loads(log.body), list)
    except ValueError:
        is_list = False
    if not (r.status == 200 and r.body == "reset" and log.status == 200 and is_list):
        raise Skip("target is not the training app (no lab control endpoint); state-dependent check not run")


def c_reflection(t):
    ctl = request(t, "GET", "/search?q=secweblab-control-42")
    if ctl.status != 200 or "secweblab-control-42" not in ctl.body:
        raise Skip("/search does not echo input here; reflection cannot be assessed (absence is not a pass)")
    r = request(t, "GET", "/search?q=" + PROBE.replace("<", "%3C").replace(">", "%3E"))
    return (PROBE not in r.body), f"status {r.status}; probe {'reflected unescaped' if PROBE in r.body else 'escaped/absent'}"


def c_enumeration(t):
    _reset(t)
    a, b = _login(t, "no-such-user-xyz", "x"), _login(t, "alice", "definitely-wrong")
    same = (a.status, a.body) == (b.status, b.body)
    return same, f"unknown user -> {a.status} {a.body!r}; known user, bad password -> {b.status} {b.body!r}"


def c_lockout(t):
    _reset(t)
    for _ in range(6):
        _login(t, "alice", "definitely-wrong")
    r = _login(t, "alice", "training-pass-1")
    return r.status != 200, f"correct password after 6 failures -> {r.status}"


def c_admin_authz(t):
    r = request(t, "GET", "/admin")
    return r.status in (401, 403), f"unauthenticated GET /admin -> {r.status}"


def c_error_handling(t):
    r = request(t, "GET", "/item?id=does-not-exist")
    if r.status < 400:
        raise Skip(f"/item?id=<unknown> returned {r.status}; no error path was exercised")
    leaked = any(s in r.body for s in ("Traceback", "File \"", ".py", "KeyError"))
    return (not leaked and r.status < 500), f"status {r.status}; internals {'leaked' if leaked else 'not leaked'}"


def c_headers(t):
    r = request(t, "GET", "/search?q=x")
    missing = [h for h in ("x-content-type-options", "content-security-policy", "x-frame-options") if h not in r.headers]
    banner = r.headers.get("server", "")
    versioned = any(ch.isdigit() for ch in banner)
    return (not missing and not versioned), f"missing: {missing or 'none'}; Server banner {banner!r}"


def c_logging(t):
    _reset(t)
    _login(t, "alice", "definitely-wrong")
    r = request(t, "GET", "/_lab/audit-log")
    return ("login_failed" in r.body), f"audit log after one failed login: {r.body[:120]}"


CHECKS: tuple[Check, ...] = (
    Check("reflected-input", "Input is output-encoded", "A03:2021 Injection (XSS)",
          "User-supplied text is HTML-escaped before it is placed in a page.", "high",
          "Reflected markup can run script in a victim's session.",
          "GET /search?q=<non-script marker>; inspect the body.", "html.escape (or a templating engine's autoescape).", c_reflection),
    Check("login-enumeration", "Login does not reveal which accounts exist", "A07:2021 Identification and Authentication Failures",
          "Unknown user and wrong password produce indistinguishable responses.", "medium",
          "Enumeration narrows credential-guessing to real accounts.",
          "POST /login for an unknown user and for a known user with a wrong password.", "Return one generic message and status.", c_enumeration),
    Check("login-lockout", "Repeated failures are throttled", "A07:2021 Identification and Authentication Failures",
          "After repeated failures the account stops accepting even the correct password for a period.", "high",
          "Unlimited guessing makes weak passwords recoverable.",
          "6 wrong logins for the fictional account, then the right password.", "Per-account/IP attempt counter with lockout or backoff.", c_lockout),
    Check("admin-authz", "Admin area requires authentication", "A01:2021 Broken Access Control",
          "An unauthenticated request to /admin is refused.", "high",
          "Missing authorization exposes privileged functions to anyone.",
          "GET /admin with no credentials.", "Enforce authentication and role checks on the server for every request.", c_admin_authz),
    Check("error-handling", "Errors do not leak internals", "A05:2021 Security Misconfiguration",
          "Bad input yields a generic 4xx without stack traces or paths.", "medium",
          "Internals help an attacker tailor further attacks.",
          "GET /item?id=<unknown>.", "Catch exceptions, return generic errors, log details server-side.", c_error_handling),
    Check("security-headers", "Hardening headers present, no version banner", "A05:2021 Security Misconfiguration",
          "nosniff, CSP and frame protection are set and the Server header has no version.", "low",
          "Headers are defence in depth; banners ease fingerprinting.",
          "GET any page; read response headers.", "Set the headers centrally; trim the Server banner.", c_headers),
    Check("security-logging", "Failed logins are logged", "A09:2021 Security Logging and Monitoring Failures",
          "A failed login produces an audit entry.", "medium",
          "Without logs, guessing attacks go unnoticed.",
          "One wrong login, then read the lab audit log.", "Log authentication failures with user and source; alert on bursts.", c_logging),
)
