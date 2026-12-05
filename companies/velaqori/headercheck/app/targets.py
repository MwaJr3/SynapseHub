"""Target policy: offline fixtures by default; live checks are scoped and opt-in."""
from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlparse


class TargetError(ValueError):
    pass


@dataclass
class ResponseDump:
    url: str
    status: int
    headers: dict[str, str]
    redirects: list[str]


def load_fixture(path: str | Path) -> ResponseDump:
    data = json.loads(Path(path).read_text())
    try:
        return ResponseDump(str(data["url"]), int(data["status"]),
                            {str(k): str(v) for k, v in dict(data["headers"]).items()},
                            [str(r) for r in data.get("redirects", [])])
    except (KeyError, TypeError, ValueError) as exc:
        raise TargetError(f"Malformed response fixture {path}: {exc}") from exc


def assert_allowed(url: str, allowlist_path: str | Path) -> str:
    """Live targets must appear in an explicit allowlist file. Anything else is
    refused — the tool never crawls or scans unrelated sites."""
    allowed = [line.strip() for line in Path(allowlist_path).read_text().splitlines()
               if line.strip() and not line.startswith("#")]
    host = (urlparse(url).hostname or "").lower()
    if not host:
        raise TargetError(f"Cannot parse target URL {url!r}.")
    for entry in allowed:
        entry_host = (urlparse(entry if "://" in entry else f"https://{entry}").hostname or entry).lower()
        if host == entry_host or host.endswith("." + entry_host):
            return host
    raise TargetError(f"Target {host!r} is not in the allowlist {allowlist_path}. "
                      "Scoped authorization is required before any live check.")


def _is_private_host(host: str) -> bool:
    import ipaddress
    import socket
    try:
        infos = socket.getaddrinfo(host, None)
    except socket.gaierror as exc:
        raise TargetError(f"Cannot resolve {host!r}: {exc}") from exc
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
            return True
    return False


def fetch_live(url: str, allowlist_path: str | Path, *, allow_private: bool = False, timeout: float = 8.0,
               max_redirects: int = 5, opener=None) -> ResponseDump:
    """Single, bounded GET of an allowlisted target. Every redirect hop is re-checked against the allowlist
    (and against private address ranges unless explicitly permitted), so a redirect cannot widen scope.
    `opener(url, timeout) -> (status, headers, location)` is injectable for tests."""
    import http.client
    from urllib.parse import urljoin

    def default_opener(u: str, t: float):
        parts = urlparse(u)
        conn_cls = http.client.HTTPSConnection if parts.scheme == "https" else http.client.HTTPConnection
        conn = conn_cls(parts.hostname, parts.port, timeout=t)
        try:
            conn.request("GET", (parts.path or "/") + (f"?{parts.query}" if parts.query else ""),
                         headers={"User-Agent": "headercheck/1.0 (security-header review)"})
            resp = conn.getresponse()
            resp.read(0)
            return resp.status, {k: v for k, v in resp.getheaders()}, resp.getheader("Location")
        finally:
            conn.close()

    opener = opener or default_opener
    redirects: list[str] = []
    current = url
    for _ in range(max_redirects + 1):
        parts = urlparse(current)
        if parts.scheme not in ("http", "https"):
            raise TargetError(f"Refusing non-HTTP(S) scheme in {current!r}.")
        host = assert_allowed(current, allowlist_path)
        if not allow_private and _is_private_host(host):
            raise TargetError(f"{host!r} resolves to a private/loopback address; pass allow_private to permit it.")
        try:
            status, headers, location = opener(current, timeout)
        except OSError as exc:
            raise TargetError(f"Live request failed ({exc.__class__.__name__}): the result is unavailable, not clean.") from exc
        if status in (301, 302, 303, 307, 308) and location:
            nxt = urljoin(current, location)
            redirects.append(f"{current} -> {nxt}")
            current = nxt
            continue
        return ResponseDump(current, status, headers, redirects)
    raise TargetError(f"Too many redirects (>{max_redirects}).")
