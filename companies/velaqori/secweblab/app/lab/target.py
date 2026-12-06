"""Target safety: loopback by default; anything else needs an explicit, exact host:port allow-list entry.

No DNS lookups are used to *widen* what is allowed, redirects are never followed, bodies are size-capped, and
the lab never crawls: every request is one the check definition names.
"""
from __future__ import annotations

import ipaddress
import urllib.error
import urllib.request
from dataclasses import dataclass
from urllib.parse import urlparse

MAX_BODY = 64 * 1024
TIMEOUT = 5.0


class TargetError(ValueError):
    pass


def _is_loopback(host: str) -> bool:
    if host == "localhost":
        return True
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        return False


@dataclass(frozen=True)
class Target:
    base: str          # http://127.0.0.1:8081 (no path)
    host: str
    port: int


def resolve_target(url: str, allow: tuple[str, ...] = ()) -> Target:
    p = urlparse(url)
    if p.scheme not in ("http", "https") or not p.hostname:
        raise TargetError("target must be an http(s) URL with a host")
    if p.username or p.password:
        raise TargetError("credentials in the target URL are not accepted")
    host = p.hostname.lower()
    port = p.port or (443 if p.scheme == "https" else 80)
    if not _is_loopback(host) and f"{host}:{port}" not in {a.lower() for a in allow}:
        raise TargetError(f"{host}:{port} is not loopback and not in the explicit allow-list "
                          f"(--allow-target {host}:{port}). Only test systems you own or are authorised to test.")
    return Target(f"{p.scheme}://{p.netloc}", host, port)


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):   # a redirect could lead off the approved target
        return None


@dataclass
class Response:
    status: int
    headers: dict
    body: str


def request(t: Target, method: str, path: str, data: bytes | None = None, headers: dict | None = None) -> Response:
    if not path.startswith("/"):
        raise TargetError("path must start with '/'")
    req = urllib.request.Request(t.base + path, data=data, method=method, headers=headers or {})
    opener = urllib.request.build_opener(_NoRedirect)
    try:
        with opener.open(req, timeout=TIMEOUT) as r:
            return Response(r.status, {k.lower(): v for k, v in r.headers.items()}, r.read(MAX_BODY).decode("utf-8", "replace"))
    except urllib.error.HTTPError as e:
        return Response(e.code, {k.lower(): v for k, v in e.headers.items()}, e.read(MAX_BODY).decode("utf-8", "replace"))
