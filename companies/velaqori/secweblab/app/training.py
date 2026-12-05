"""Isolated in-process web-security training fixtures and repeatable checks.

No socket is opened and no user-supplied target is contacted.
"""
from __future__ import annotations

from typing import Any

from fastapi import FastAPI, Header, HTTPException
from fastapi.testclient import TestClient


def _create_training_app(*, hardened: bool) -> FastAPI:
    app = FastAPI(title="SecWebLab isolated fixture")
    app.state.audit_events = []
    users = {
        "alice": {"password": "correct-password", "role": "viewer"},
        "bob": {"password": "another-password", "role": "viewer"},
        "admin": {"password": "training-admin-password", "role": "admin"},
    }
    documents = {1: {"owner": "alice", "content": "synthetic private training record"}}

    def identity(authorization: str | None) -> str | None:
        if not authorization or not authorization.startswith("Bearer "):
            return None
        return {
            "alice-token": "alice",
            "bob-token": "bob",
            "admin-token": "admin",
        }.get(authorization.removeprefix("Bearer ").strip())

    def denied(action: str, actor: str | None) -> None:
        if hardened:
            app.state.audit_events.append({"action": action, "actor": actor or "anonymous"})

    @app.middleware("http")
    async def security_headers(request, call_next):
        response = await call_next(request)
        if hardened:
            response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
            response.headers["X-Content-Type-Options"] = "nosniff"
            response.headers["Referrer-Policy"] = "no-referrer"
            response.headers["Cache-Control"] = "no-store"
        return response

    @app.get("/health")
    def health():
        return {"status": "ok", "fixture": "hardened" if hardened else "vulnerable"}

    @app.get("/documents/{document_id}")
    def read_document(document_id: int, authorization: str | None = Header(default=None)):
        actor = identity(authorization)
        if actor is None:
            raise HTTPException(status_code=401, detail="Authentication required")
        document = documents.get(document_id)
        if document is None:
            raise HTTPException(status_code=404, detail="Document not found")
        if hardened and document["owner"] != actor:
            denied("document.authorization.denied", actor)
            raise HTTPException(status_code=403, detail="Access denied")
        return {"id": document_id, "content": document["content"]}

    @app.get("/admin")
    def admin_area(authorization: str | None = Header(default=None)):
        actor = identity(authorization)
        if actor is None:
            raise HTTPException(status_code=401, detail="Authentication required")
        if hardened and users[actor]["role"] != "admin":
            denied("admin.authorization.denied", actor)
            raise HTTPException(status_code=403, detail="Access denied")
        return {"message": "training-only administrative content"}

    @app.post("/documents", status_code=201)
    def create_document(payload: dict[str, Any], authorization: str | None = Header(default=None)):
        actor = identity(authorization)
        if actor is None:
            raise HTTPException(status_code=401, detail="Authentication required")
        value = payload.get("content")
        if hardened and (not isinstance(value, str) or not value.strip() or len(value) > 256):
            raise HTTPException(status_code=422, detail="Document content is invalid")
        if not isinstance(value, str):
            value = str(value)
        return {"id": 2, "owner": actor, "content": value}

    @app.post("/login")
    def login(payload: dict[str, Any]):
        username = str(payload.get("username", ""))
        password = str(payload.get("password", ""))
        user = users.get(username)
        if not user or password != user["password"]:
            detail = "Invalid credentials" if hardened else ("Unknown user" if not user else "Wrong password")
            raise HTTPException(status_code=401, detail=detail)
        return {"token": f"{username}-token"}

    return app


def run_lab(fixture: str) -> dict:
    """Run the same security assertions against the vulnerable or remediated fixture."""
    if fixture not in {"vulnerable", "hardened"}:
        raise ValueError("fixture must be vulnerable or hardened")
    app = _create_training_app(hardened=fixture == "hardened")
    checks: list[dict] = []

    def record(test_case: str, passed: bool, expected: str, observed: str, severity: str, remediation: str) -> None:
        checks.append({
            "test_case": test_case,
            "passed": passed,
            "expected": expected,
            "observed": observed,
            "severity": severity,
            "remediation": remediation,
        })

    with TestClient(app) as client:
        viewer = {"Authorization": "Bearer bob-token"}
        admin = {"Authorization": "Bearer admin-token"}

        response = client.get("/documents/1", headers=viewer)
        record(
            "document_authorization", response.status_code == 403,
            "403 for a different owner's document", f"HTTP {response.status_code}", "high",
            "Enforce document ownership on every read and write operation.",
        )

        response = client.get("/admin", headers=viewer)
        record(
            "admin_authorization", response.status_code == 403,
            "403 for a viewer accessing the admin area", f"HTTP {response.status_code}", "high",
            "Enforce role permissions server-side for administrative routes.",
        )

        response = client.post("/documents", headers=admin, json={"content": ""})
        record(
            "input_validation", response.status_code in (400, 422),
            "Reject empty document content", f"HTTP {response.status_code}", "medium",
            "Validate type, non-empty content and maximum length before persistence.",
        )

        unknown = client.post("/login", json={"username": "nobody", "password": "wrong"})
        known = client.post("/login", json={"username": "alice", "password": "wrong"})
        same_error = unknown.status_code == known.status_code and unknown.json() == known.json()
        record(
            "generic_auth_errors", same_error,
            "Same status and response for unknown users and wrong passwords",
            f"unknown={unknown.json()} known={known.json()}", "medium",
            "Return generic authentication failures and avoid account-enumeration signals.",
        )

        health = client.get("/health")
        required_headers = ("content-security-policy", "x-content-type-options", "referrer-policy")
        missing = [name for name in required_headers if name not in health.headers]
        record(
            "security_headers", not missing,
            "CSP, X-Content-Type-Options and Referrer-Policy present",
            f"missing={missing}", "low",
            "Set browser security headers appropriate to the application's deployment.",
        )

    audit_actions = {event["action"] for event in app.state.audit_events}
    logged_denials = {"document.authorization.denied", "admin.authorization.denied"} <= audit_actions
    record(
        "security_audit_logging", logged_denials,
        "Denied document and admin access attempts are audited",
        f"recorded={sorted(audit_actions)}", "medium",
        "Record authorization failures with actor, action, target and UTC time without logging secrets.",
    )

    findings = [
        {
            "test_case": item["test_case"],
            "severity": item["severity"],
            "title": f"Security test failed: {item['test_case'].replace('_', ' ')}",
            "evidence": item["observed"],
            "remediation": item["remediation"],
        }
        for item in checks if not item["passed"]
    ]
    return {
        "fixture": fixture,
        "status": "passed" if not findings else "findings",
        "checks": checks,
        "findings": findings,
        "limitations": [
            "Runs only against an in-process synthetic FastAPI fixture; no socket or external target is contacted.",
            "The fixtures use synthetic identities and simplified controls; they are not production authentication implementations.",
            "A passing lab run covers only the listed test cases and is not proof that an application is secure.",
        ],
    }
