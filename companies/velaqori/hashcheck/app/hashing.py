"""Streaming SHA-256 file hashing and expected-digest comparison."""
from __future__ import annotations

from dataclasses import dataclass
import hashlib
import hmac
import os
from pathlib import Path
import re
import stat


class HashCheckError(Exception):
    """Raised when a file cannot be safely read, hashed, or compared."""


_SHA256_RE = re.compile(r"^[0-9a-fA-F]{64}$")


@dataclass(frozen=True, slots=True)
class FileDigest:
    path: Path
    size: int
    sha256: str


@dataclass(frozen=True, slots=True)
class HashComparison:
    path: Path
    size: int
    expected_sha256: str
    actual_sha256: str
    matched: bool


def normalize_sha256(value: str) -> str:
    """Validate and normalize a 64-character hexadecimal SHA-256 digest."""
    if not isinstance(value, str) or not _SHA256_RE.fullmatch(value.strip()):
        raise HashCheckError("expected digest must be a 64-character hexadecimal SHA-256 string")
    return value.strip().lower()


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


def compare_file_hash(
    path: Path,
    expected_sha256: str,
    *,
    chunk_size: int = 1024 * 1024,
) -> HashComparison:
    """Compare a file's actual SHA-256 digest against an expected SHA-256 digest."""
    expected = normalize_sha256(expected_sha256)
    digest = hash_file(path, chunk_size=chunk_size)
    matched = hmac.compare_digest(digest.sha256, expected)
    return HashComparison(
        path=digest.path,
        size=digest.size,
        expected_sha256=expected,
        actual_sha256=digest.sha256,
        matched=matched,
    )
