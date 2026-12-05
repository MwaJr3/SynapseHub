"""Credential redaction applied to every parsed record before storage or display.

Logs routinely contain secrets by accident (passwords in URLs, bearer tokens, API keys). The original upload is
not retained; only the redacted text is stored, and the number of redactions is surfaced so the analyst knows.
Redaction is best-effort pattern matching — it reduces exposure, it does not guarantee a log is secret-free."""
from __future__ import annotations

import re

MASK = "[REDACTED]"
_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("private-key", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)")),
    ("authorization", re.compile(r"(?i)\b(authorization\s*[:=]\s*(?:bearer|basic|token)\s+)[A-Za-z0-9._~+/=-]{8,}")),
    ("bearer", re.compile(r"(?i)\b(bearer\s+)[A-Za-z0-9._~+/=-]{12,}")),
    ("url-credentials", re.compile(r"(?i)\b([a-z][a-z0-9+.-]*://[^\s:/@]+:)[^\s@/]+(@)")),
    ("aws-key-id", re.compile(r"\b(AKIA|ASIA)[0-9A-Z]{16}\b")),
    ("jwt", re.compile(r"\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b")),
    ("key-value", re.compile(r"(?i)\b((?:pass(?:word|wd)?|pwd|secret|token|api[_-]?key|access[_-]?key|client[_-]?secret)\s*[=:]\s*)(?:\"[^\"]*\"|'[^']*'|[^\s,;&\"']+)")),
]


def redact(text: str) -> tuple[str, int]:
    """Return (redacted_text, number_of_redactions)."""
    count = 0
    for name, pattern in _PATTERNS:
        def repl(m: re.Match[str], name: str = name) -> str:
            nonlocal count
            count += 1
            if name in ("aws-key-id", "jwt", "private-key"):
                return MASK
            if name == "url-credentials":
                return f"{m.group(1)}{MASK}{m.group(2)}"
            return f"{m.group(1)}{MASK}"
        text = pattern.sub(repl, text)
    return text, count
