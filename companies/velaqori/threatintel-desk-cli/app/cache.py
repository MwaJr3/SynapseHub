"""Result cache with explicit provenance and retrieval time."""
from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

from .providers import Verdict


DEFAULT_TTL_HOURS = 24.0


def save(path: str | Path, verdict: Verdict) -> None:
    if verdict.result == "unavailable":
        return  # an outage must never be remembered as an answer
    p = Path(path)
    rows = load_all(path)
    rows.append(verdict.__dict__)
    p.write_text(json.dumps(rows, indent=2))


def load_all(path: str | Path) -> list[dict]:
    p = Path(path)
    return json.loads(p.read_text()) if p.exists() else []


def cached_lookup(path: str | Path, provider_name: str, value: str, ttl_hours: float = DEFAULT_TTL_HOURS,
                  now: datetime | None = None) -> Verdict | None:
    """Return a cached verdict only while fresh; expired entries are ignored (re-queried)."""
    now = now or datetime.now(timezone.utc)
    for row in reversed(load_all(path)):
        if row["provider"] == provider_name and row["indicator"] == value:
            try:
                age = now - datetime.fromisoformat(row["retrieved_at"])
            except ValueError:
                return None
            if age > timedelta(hours=ttl_hours) or row["result"] == "unavailable":
                return None
            return Verdict(provider=row["provider"], indicator=row["indicator"], result=row["result"],
                           detail=row["detail"], retrieved_at=row["retrieved_at"], cached=True)
    return None
