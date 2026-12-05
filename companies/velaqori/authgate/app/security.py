"""Security building blocks: headers, bounded rate limiter, escaping, CSRF compare."""
from __future__ import annotations

import hmac
import secrets
import time


def security_headers(include_hsts: bool = False) -> dict[str, str]:
    headers = {
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; "
                                   "frame-ancestors 'none'; base-uri 'none'",
        "X-Frame-Options": "DENY",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
        "Cache-Control": "no-store",
        "Cross-Origin-Opener-Policy": "same-origin",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    }
    if include_hsts:
        headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return headers


class RateLimiter:
    """Fixed-window limiter. Memory bounded: stale windows are pruned and size is capped."""

    def __init__(self, max_per_window: int = 10, window_seconds: int = 60, max_keys: int = 10_000) -> None:
        self.max = max_per_window
        self.window = window_seconds
        self.max_keys = max_keys
        self._hits: dict[str, tuple[int, int]] = {}

    def _prune(self, window_id: int) -> None:
        for key in [k for k, (w, _) in self._hits.items() if w != window_id]:
            del self._hits[key]

    def allow(self, key: str) -> bool:
        window_id = int(time.time()) // self.window
        if len(self._hits) >= self.max_keys:
            self._prune(window_id)
            if len(self._hits) >= self.max_keys:
                return False  # fail closed under key-flooding
        stored = self._hits.get(key)
        if stored is None or stored[0] != window_id:
            self._hits[key] = (window_id, 1)
            return True
        if stored[1] >= self.max:
            return False
        self._hits[key] = (window_id, stored[1] + 1)
        return True


def new_csrf() -> str:
    return secrets.token_urlsafe(24)


def csrf_ok(expected: str, supplied: str) -> bool:
    return bool(expected) and hmac.compare_digest(expected, supplied or "")
