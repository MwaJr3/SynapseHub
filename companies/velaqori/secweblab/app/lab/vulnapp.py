"""DELIBERATELY VULNERABLE training application (mode='vulnerable') and its remediated twin (mode='fixed').

Isolation: binds 127.0.0.1 only (serve() refuses anything else), holds fictional data, has no file or network
side effects, and keeps all state in memory. NEVER expose it publicly. Reset with POST /_lab/reset or restart.
"""
from __future__ import annotations

import html
import json
import platform
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

USERS = {"alice": "training-pass-1"}          # fictional lab credential
ADMIN_TOKEN = "lab-admin-token"                # fictional lab token
ITEMS = {"1": "widget", "2": "gadget"}
MAX_FAILS = 5
LOOPBACK = "127.0.0.1"


class LabState:
    def __init__(self, mode: str):
        if mode not in ("vulnerable", "fixed"):
            raise ValueError("mode must be 'vulnerable' or 'fixed'")
        self.mode = mode
        self.lock = threading.Lock()
        self.reset()

    def reset(self) -> None:
        with getattr(self, "lock", threading.Lock()):
            self.fails: dict[str, int] = {}
            self.audit: list[str] = []


def _clean(s: str) -> str:
    return "".join(c if c.isprintable() else "?" for c in s)[:80]      # no log forging via control chars


def make_handler(state: LabState):
    fixed = state.mode == "fixed"

    class H(BaseHTTPRequestHandler):
        server_version = "LabServer" if fixed else f"LabServer/0.1 Python/{platform.python_version()}"
        sys_version = ""

        def log_message(self, *a):  # keep test output quiet
            pass

        def _send(self, code: int, body: str, ctype: str = "text/html; charset=utf-8") -> None:
            data = body.encode()
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            if fixed:
                self.send_header("X-Content-Type-Options", "nosniff")
                self.send_header("Content-Security-Policy", "default-src 'self'")
                self.send_header("X-Frame-Options", "DENY")
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):
            u = urlparse(self.path)
            q = parse_qs(u.query)
            if u.path == "/search":
                term = q.get("q", [""])[0]
                self._send(200, f"<p>Results for {html.escape(term) if fixed else term}</p>")
            elif u.path == "/admin":
                ok = self.headers.get("Authorization") == f"Bearer {ADMIN_TOKEN}"
                if fixed and not ok:
                    self._send(401, "authentication required")
                else:
                    self._send(200, "<h1>Admin panel (fictional)</h1>")
            elif u.path == "/item":
                item_id = q.get("id", [""])[0]
                if item_id in ITEMS:
                    self._send(200, json.dumps({"id": item_id, "name": ITEMS[item_id]}), "application/json")
                elif fixed:
                    self._send(404, json.dumps({"error": "not found"}), "application/json")
                else:
                    self._send(500, "Traceback (most recent call last):\n  File \"/srv/lab/app.py\", line 42, in item\n"
                                    f"    name = ITEMS[{item_id!r}]\nKeyError: {item_id!r}\n", "text/plain")
            elif u.path == "/_lab/audit-log":
                self._send(200, json.dumps(state.audit), "application/json")
            else:
                self._send(404, "not found")

        def do_POST(self):
            u = urlparse(self.path)
            if u.path == "/_lab/reset":
                state.reset()
                return self._send(200, "reset")
            if u.path != "/login":
                return self._send(404, "not found")
            n = min(int(self.headers.get("Content-Length") or 0), 4096)
            form = parse_qs(self.rfile.read(n).decode("utf-8", "replace"))
            user, pw = form.get("user", [""])[0], form.get("password", [""])[0]
            with state.lock:
                if not fixed:
                    if user not in USERS:
                        return self._send(404, "no such user")
                    return self._send(200, "welcome") if USERS[user] == pw else self._send(401, "wrong password")
                if state.fails.get(user, 0) >= MAX_FAILS:
                    state.audit.append(f"login_blocked user={_clean(user)}")
                    return self._send(429, "too many attempts")
                if USERS.get(user) == pw and user in USERS:
                    state.fails.pop(user, None)
                    return self._send(200, "welcome")
                state.fails[user] = state.fails.get(user, 0) + 1
                state.audit.append(f"login_failed user={_clean(user)}")
                return self._send(401, "invalid credentials")

    return H


def serve(mode: str, host: str = LOOPBACK, port: int = 0) -> ThreadingHTTPServer:
    if host != LOOPBACK:
        raise ValueError("the vulnerable lab app only binds to 127.0.0.1")
    return ThreadingHTTPServer((host, port), make_handler(LabState(mode)))
