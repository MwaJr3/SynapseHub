"""Baseline history for file observations. A corrupt or foreign state file is an error, never 'first run'."""
from __future__ import annotations

import json
import os
import tempfile
from pathlib import Path

from .collectors import FileFact

VERSION = 1


class StateError(ValueError):
    pass


def load(path: str | Path) -> dict[str, FileFact] | None:
    """None = no baseline yet (file absent). Anything unreadable/invalid raises StateError."""
    p = Path(path)
    if not p.exists():
        return None
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        if data.get("version") != VERSION or not isinstance(data.get("files"), list):
            raise StateError(f"{p}: not a hostwatch state file (version {VERSION})")
        return {f["path"]: FileFact(f["path"], int(f["size"]), float(f["mtime"]), f.get("sha256"))
                for f in data["files"]}
    except StateError:
        raise
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
        raise StateError(f"cannot read state {p}: {exc}") from exc


def save(path: str | Path, facts: list[FileFact], collected_at: str) -> None:
    p = Path(path)
    payload = {"version": VERSION, "collected_at": collected_at,
               "files": [{"path": f.path, "size": f.size, "mtime": f.mtime, "sha256": f.sha256} for f in facts]}
    fd, tmp = tempfile.mkstemp(dir=p.parent or ".", prefix=".hostwatch-", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(payload, fh, indent=1)
        os.chmod(tmp, 0o600)
        os.replace(tmp, p)             # atomic: a crash never leaves a half-written baseline
    except OSError as exc:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise StateError(f"cannot write state {p}: {exc}") from exc
