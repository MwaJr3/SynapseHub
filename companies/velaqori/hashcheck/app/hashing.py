"""Streaming SHA-256 file hashing with conservative filesystem handling."""
from __future__ import annotations

from dataclasses import dataclass
import hashlib
import os
from pathlib import Path
import stat


class HashCheckError(Exception):
    """Raised when a file cannot be safely read or hashed."""


@dataclass(frozen=True, slots=True)
class FileDigest:
    path: Path
    size: int
    sha256: str


def hash_file(path: Path, *, chunk_size: int = 1024 * 1024) -> FileDigest:
    """Hash a regular file incrementally without loading it fully into memory."""
    if isinstance(chunk_size, bool) or not isinstance(chunk_size, int) or chunk_size < 1:
        raise ValueError("chunk_size must be a positive integer")
    source = Path(path)
    if source.is_symlink():
        raise HashCheckError("symbolic links are not followed")

    flags = os.O_RDONLY
    if hasattr(os, "O_BINARY"):
        flags |= os.O_BINARY
    if hasattr(os, "O_NOFOLLOW"):
        flags |= os.O_NOFOLLOW
    try:
        descriptor = os.open(source, flags)
        with os.fdopen(descriptor, "rb") as stream:
            metadata = os.fstat(stream.fileno())
            if not stat.S_ISREG(metadata.st_mode):
                raise HashCheckError("input is not a regular file")
            digest = hashlib.sha256()
            size = 0
            while chunk := stream.read(chunk_size):
                digest.update(chunk)
                size += len(chunk)
            return FileDigest(path=source, size=size, sha256=digest.hexdigest())
    except HashCheckError:
        raise
    except OSError as exc:
        raise HashCheckError("file could not be read safely") from exc
