"""Explainable URL feature extraction — independent of any model (testable).

Features are structural properties of the URL string ONLY. The tool never
visits URLs, resolves DNS, or opens network connections; extraction is 100% offline.
"""
from __future__ import annotations

from collections import Counter
from dataclasses import dataclass
import ipaddress
import math
import re
from urllib.parse import urlparse

FEATURE_NAMES = (
    "url_length",
    "host_length",
    "num_dots",
    "num_hyphens",
    "num_digits",
    "has_ip_host",
    "has_at_sign",
    "has_https",
    "num_subdomains",
    "path_length",
    "has_suspicious_tld",
    "digit_letter_ratio",
    "char_entropy",
    "query_length",
    "suspicious_token_count",
)

SUSPICIOUS_TLDS = {
    "tk", "ml", "ga", "cf", "gq", "xyz", "top", "click", "zip", "mov",
    "life", "icu", "buzz", "work", "support", "rest", "fit",
}
SUSPICIOUS_TOKENS = (
    "login", "signin", "verify", "secure", "account", "update",
    "confirm", "banking", "wallet", "password", "auth", "recover",
)
_MULTI_PART_SUFFIXES = {
    "co.uk", "org.uk", "ac.uk", "gov.uk", "com.au", "co.jp", "com.br", "co.za",
}


@dataclass(frozen=True)
class UrlFeatures:
    values: tuple[float, ...]

    def as_dict(self) -> dict[str, float]:
        return dict(zip(FEATURE_NAMES, self.values))


def _shannon_entropy(text: str) -> float:
    if not text:
        return 0.0
    counts = Counter(text)
    total = len(text)
    return -sum((c / total) * math.log2(c / total) for c in counts.values())


def registered_domain(url: str) -> str:
    """Best-effort offline registrable domain grouping key for split hygiene."""
    raw = url.strip()
    parsed = urlparse(raw if "://" in raw else "http://" + raw)
    host = (parsed.hostname or "").lower().strip(".")
    if not host:
        return ""
    try:
        ipaddress.ip_address(host)
        return host
    except ValueError:
        pass
    if re.fullmatch(r"\d{1,3}(\.\d{1,3}){3}", host):
        return host
    parts = host.split(".")
    if len(parts) >= 3 and ".".join(parts[-2:]) in _MULTI_PART_SUFFIXES:
        return ".".join(parts[-3:])
    return ".".join(parts[-2:]) if len(parts) >= 2 else host


def extract(url: str) -> UrlFeatures:
    raw = url.strip()
    if not raw:
        raise ValueError("Empty URL has no features.")
    parsed = urlparse(raw if "://" in raw else "http://" + raw)
    host = parsed.hostname or ""
    path = parsed.path or ""
    query = parsed.query or ""
    labels = host.split(".") if host else []
    is_ip = bool(re.fullmatch(r"\d{1,3}(\.\d{1,3}){3}", host))
    if not is_ip and host:
        try:
            ipaddress.ip_address(host)
            is_ip = True
        except ValueError:
            is_ip = False
    letters = sum(c.isalpha() for c in raw)
    digits = sum(c.isdigit() for c in raw)
    ratio = digits / max(1, letters + digits)
    lowered = raw.lower()
    token_hits = sum(1 for tok in SUSPICIOUS_TOKENS if tok in lowered)
    subdomains = 0 if is_ip else max(0, len(labels) - (3 if ".".join(labels[-2:]).lower() in _MULTI_PART_SUFFIXES else 2))
    values = (
        float(len(raw)),
        float(len(host)),
        float(raw.count(".")),
        float(raw.count("-")),
        float(digits),
        1.0 if is_ip else 0.0,
        1.0 if "@" in raw else 0.0,
        1.0 if lowered.startswith("https://") else 0.0,
        float(subdomains),
        float(len(path)),
        1.0 if (not is_ip and labels and labels[-1].lower() in SUSPICIOUS_TLDS) else 0.0,
        round(ratio, 4),
        round(_shannon_entropy(raw), 4),
        float(len(query)),
        float(token_hits),
    )
    return UrlFeatures(values)
