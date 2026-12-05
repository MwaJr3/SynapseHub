"""Evidence intake: hashing, metadata, provenance, duplicates. Source files stay read-only."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
import hashlib
import os
from pathlib import Path
import stat


class IntakeError(ValueError):
    pass


@dataclass
class EvidenceItem:
    path: str
    sha256: str
    size: int
    mtime: float
    collected_by: str
    collected_at: str
    notes: str = ""
    source: str = ""
    acquisition_method: str = "read-only-file-intake"
    duplicate_of: int | None = None


def hash_file(path: str | Path, chunk_size: int = 65536) -> str:
    """Streamed hashing — bounded memory, refuses symlinks and non-regular files."""
    p = Path(path)
    if p.is_symlink():
        raise IntakeError(f"Refusing symbolic link evidence target: {path}")
    flags = os.O_RDONLY | getattr(os, "O_BINARY", 0) | getattr(os, "O_NOFOLLOW", 0)
    h = hashlib.sha256()
    try:
        fd = os.open(p, flags)
        with os.fdopen(fd, "rb") as fh:
            st = os.fstat(fh.fileno())
            if not stat.S_ISREG(st.st_mode):
                raise IntakeError(f"{path} is not a regular file.")
            for chunk in iter(lambda: fh.read(chunk_size), b""):
                h.update(chunk)
    except OSError as exc:
        raise IntakeError(f"Cannot read {path}: {exc}") from exc
    return h.hexdigest()


def collect(
    path: str | Path,
    collected_by: str,
    notes: str = "",
    *,
    source: str = "",
    acquisition_method: str = "read-only-file-intake",
) -> EvidenceItem:
    p = Path(path)
    if p.is_symlink() or not p.is_file():
        raise IntakeError(f"{path} is not a readable regular file (evidence must exist at collection time).")
    st = p.stat()
    return EvidenceItem(
        str(p),
        hash_file(p),
        st.st_size,
        st.st_mtime,
        collected_by.strip() or "unknown",
        datetime.now(timezone.utc).isoformat(),
        notes,
        source=source.strip(),
        acquisition_method=acquisition_method.strip() or "read-only-file-intake",
    )


def build_timeline(entries: list[tuple[str, str, str]]) -> list[dict]:
    """entries: (timestamp, source, description). Metadata-derived timelines are
    labelled as such — timestamps can be altered and never prove chronology."""
    rows = [{"timestamp": ts, "source": src, "description": desc} for ts, src, desc in entries]
    rows.sort(key=lambda r: r["timestamp"])
    return rows
