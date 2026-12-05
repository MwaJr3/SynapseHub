"""Versioned JSON manifests and read-only integrity verification."""
from __future__ import annotations

from datetime import datetime, timezone
import json
import os
from pathlib import Path, PurePosixPath
import re
import tempfile
from typing import Iterable, Any

from .hashing import HashCheckError, hash_file


class ManifestError(Exception):
    """Raised when a manifest is malformed or unsafe to interpret."""


_DIGEST = re.compile(r"^[0-9a-f]{64}$")


def _root_directory(root: Path) -> Path:
    try:
        resolved = Path(root).expanduser().resolve(strict=True)
    except OSError as exc:
        raise HashCheckError("root directory is unavailable") from exc
    if not resolved.is_dir():
        raise HashCheckError("root must be an existing directory")
    return resolved


def _excluded_paths(paths: Iterable[Path], root: Path) -> set[Path]:
    excluded: set[Path] = set()
    for item in paths:
        candidate = Path(item).expanduser().resolve(strict=False)
        if candidate.is_relative_to(root):
            excluded.add(candidate)
    return excluded


def _walk_files(root: Path, excluded: set[Path]) -> list[Path]:
    found: list[Path] = []

    def raise_walk_error(error: OSError) -> None:
        raise HashCheckError("a directory could not be read safely") from error

    for current, directories, filenames in os.walk(root, topdown=True, followlinks=False, onerror=raise_walk_error):
        current_path = Path(current)
        directories[:] = sorted(
            name for name in directories
            if not (current_path / name).is_symlink()
        )
        for filename in sorted(filenames):
            candidate = current_path / filename
            if candidate.is_symlink():
                continue
            try:
                if candidate.resolve(strict=True) in excluded:
                    continue
                if candidate.is_file():
                    found.append(candidate)
            except OSError as exc:
                raise HashCheckError("a file could not be inspected safely") from exc
    return sorted(found, key=lambda item: item.relative_to(root).as_posix())


def build_manifest(root: Path, *, exclude_paths: Iterable[Path] = ()) -> dict[str, Any]:
    """Build a deterministic SHA-256 manifest for regular files below root."""
    base = _root_directory(root)
    excluded = _excluded_paths(exclude_paths, base)
    records: list[dict[str, Any]] = []
    for path in _walk_files(base, excluded):
        digest = hash_file(path)
        records.append({
            "path": path.relative_to(base).as_posix(),
            "size": digest.size,
            "sha256": digest.sha256,
        })
    return {
        "schema_version": 1,
        "algorithm": "sha256",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "files": records,
    }


def _validate_manifest(manifest: Any) -> list[dict[str, Any]]:
    if not isinstance(manifest, dict) or manifest.get("schema_version") != 1:
        raise ManifestError("unsupported or invalid manifest schema")
    if manifest.get("algorithm") != "sha256":
        raise ManifestError("manifest must use sha256")
    files = manifest.get("files")
    if not isinstance(files, list):
        raise ManifestError("manifest files must be a list")
    validated: list[dict[str, Any]] = []
    seen: set[str] = set()
    for record in files:
        if not isinstance(record, dict):
            raise ManifestError("manifest file records must be objects")
        raw_path, size, digest = record.get("path"), record.get("size"), record.get("sha256")
        if not isinstance(raw_path, str) or not raw_path or "\\" in raw_path:
            raise ManifestError("manifest contains an invalid relative path")
        relative = PurePosixPath(raw_path)
        if not relative.parts or relative.is_absolute() or any(part in ("", ".", "..") for part in relative.parts) or relative.as_posix() != raw_path:
            raise ManifestError("manifest contains an unsafe relative path")
        if raw_path in seen:
            raise ManifestError("manifest contains duplicate file paths")
        seen.add(raw_path)
        if isinstance(size, bool) or not isinstance(size, int) or size < 0:
            raise ManifestError("manifest contains an invalid file size")
        if not isinstance(digest, str) or not _DIGEST.fullmatch(digest):
            raise ManifestError("manifest contains an invalid SHA-256 digest")
        validated.append({"path": raw_path, "size": size, "sha256": digest})
    return validated


def write_manifest(manifest: dict[str, Any], destination: Path) -> Path:
    """Write a manifest atomically; refuse to overwrite an existing file."""
    _validate_manifest(manifest)
    target = Path(destination).expanduser()
    try:
        parent = target.parent.resolve(strict=True)
    except OSError as exc:
        raise HashCheckError("destination directory is unavailable") from exc
    if not target.name:
        raise HashCheckError("destination must name a file")
    target = parent / target.name
    if target.exists() or target.is_symlink():
        raise HashCheckError("destination already exists")
    temporary_name: str | None = None
    try:
        with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=parent, prefix=".hashcheck-", suffix=".tmp", delete=False) as stream:
            temporary_name = stream.name
            json.dump(manifest, stream, indent=2, sort_keys=True)
            stream.write("\n")
            stream.flush()
            os.fsync(stream.fileno())
        # Hard-link publication is atomic and fails rather than replacing a file
        # created concurrently after the initial existence check.
        os.link(temporary_name, target)
        os.unlink(temporary_name)
        return target
    except (OSError, TypeError, ValueError) as exc:
        if temporary_name:
            try:
                os.unlink(temporary_name)
            except OSError:
                pass
        raise HashCheckError("manifest could not be written atomically") from exc


def load_manifest(path: Path) -> dict[str, Any]:
    try:
        with Path(path).open("r", encoding="utf-8") as stream:
            manifest = json.load(stream)
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        raise ManifestError("manifest could not be read as valid JSON") from exc
    _validate_manifest(manifest)
    return manifest


def _safe_target(root: Path, relative_path: str) -> Path:
    candidate = root.joinpath(*PurePosixPath(relative_path).parts)
    current = root
    for part in PurePosixPath(relative_path).parts:
        current = current / part
        if current.is_symlink():
            raise ManifestError("manifest path traverses a symbolic link")
    resolved = candidate.resolve(strict=False)
    if not resolved.is_relative_to(root):
        raise ManifestError("manifest path escapes the selected root")
    return candidate


def verify_manifest(root: Path, manifest: dict[str, Any], *, exclude_paths: Iterable[Path] = ()) -> dict[str, Any]:
    """Compare a trusted manifest with current files without modifying evidence."""
    base = _root_directory(root)
    records = _validate_manifest(manifest)
    excluded = _excluded_paths(exclude_paths, base)
    current_files = _walk_files(base, excluded)
    current_by_relative = {item.relative_to(base).as_posix(): item for item in current_files}
    expected_paths = {item["path"] for item in records}
    results: list[dict[str, Any]] = []

    for record in records:
        relative = record["path"]
        try:
            target = _safe_target(base, relative)
            if target.resolve(strict=False) in excluded:
                continue
            if not target.exists():
                results.append({"path": relative, "status": "missing"})
                continue
            digest = hash_file(target)
            status = "unchanged" if digest.size == record["size"] and digest.sha256 == record["sha256"] else "changed"
            results.append({"path": relative, "status": status, "expected_sha256": record["sha256"], "actual_sha256": digest.sha256})
        except (OSError, HashCheckError, ManifestError):
            results.append({"path": relative, "status": "inaccessible"})

    for relative in sorted(set(current_by_relative) - expected_paths):
        results.append({"path": relative, "status": "new"})

    results.sort(key=lambda item: item["path"])
    statuses = ("unchanged", "changed", "missing", "new", "inaccessible")
    summary = {status: sum(item["status"] == status for item in results) for status in statuses}
    return {"schema_version": 1, "root": str(base), "files": results, "summary": summary}
