"""Safe, deterministic file discovery without following symbolic links."""
from __future__ import annotations

import os
from pathlib import Path, PurePosixPath
from typing import Iterable

from .hashing import HashCheckError


def resolve_root_directory(root: Path) -> Path:
    """Resolve and validate an existing directory scope."""
    try:
        resolved = Path(root).expanduser().resolve(strict=True)
    except OSError as exc:
        raise HashCheckError("root directory is unavailable") from exc
    if not resolved.is_dir():
        raise HashCheckError("root must be an existing directory")
    return resolved


def resolve_excluded_paths(paths: Iterable[Path], root: Path) -> set[Path]:
    """Normalize excluded paths that reside inside the root directory."""
    excluded: set[Path] = set()
    for item in paths:
        candidate = Path(item).expanduser().resolve(strict=False)
        if candidate.is_relative_to(root):
            excluded.add(candidate)
    return excluded


def discover_files(root: Path, *, excluded: set[Path] | None = None) -> list[Path]:
    """Discover regular files below root deterministically without following symlinks."""
    excluded_set = excluded or set()
    found: list[Path] = []

    def raise_walk_error(error: OSError) -> None:
        raise HashCheckError("a directory could not be read safely") from error

    for current, directories, filenames in os.walk(
        root, topdown=True, followlinks=False, onerror=raise_walk_error
    ):
        current_path = Path(current)
        directories[:] = sorted(
            name for name in directories if not (current_path / name).is_symlink()
        )
        for filename in sorted(filenames):
            candidate = current_path / filename
            if candidate.is_symlink():
                continue
            try:
                if candidate.resolve(strict=True) in excluded_set:
                    continue
                if candidate.is_file():
                    found.append(candidate)
            except OSError as exc:
                raise HashCheckError("a file could not be inspected safely") from exc
    return sorted(found, key=lambda item: item.relative_to(root).as_posix())


def resolve_safe_target(root: Path, relative_path: str, error_cls: type[Exception]) -> Path:
    """Resolve a manifest-supplied POSIX relative path while blocking traversal and symlinks."""
    parts = PurePosixPath(relative_path).parts
    candidate = root.joinpath(*parts)
    current = root
    for part in parts:
        current = current / part
        if current.is_symlink():
            raise error_cls("manifest path traverses a symbolic link")
    resolved = candidate.resolve(strict=False)
    if not resolved.is_relative_to(root):
        raise error_cls("manifest path escapes the selected root")
    return candidate
