"""Versioned JSON manifests, optional HMAC authentication, and read-only verification."""
from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import hmac
import json
import os
from pathlib import Path, PurePosixPath
import re
import tempfile
from typing import Any, Iterable

from .discovery import (
    discover_files,
    resolve_excluded_paths,
    resolve_root_directory,
    resolve_safe_target,
)
from .hashing import HashCheckError, hash_file


class ManifestError(Exception):
    """Raised when a manifest is malformed, unauthenticated, or unsafe to interpret."""


_DIGEST = re.compile(r"^[0-9a-f]{64}$")


def _canonical_payload(manifest: dict[str, Any]) -> bytes:
    payload = {
        "schema_version": manifest["schema_version"],
        "algorithm": manifest["algorithm"],
        "created_at": manifest.get("created_at", ""),
        "files": manifest["files"],
    }
    return json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")


def compute_manifest_hmac(manifest: dict[str, Any], key: bytes) -> str:
    """Compute an HMAC-SHA256 tag over the canonical manifest body."""
    if not isinstance(key, (bytes, bytearray)) or len(key) < 16:
        raise ManifestError("HMAC key must be at least 16 bytes")
    return hmac.new(bytes(key), _canonical_payload(manifest), hashlib.sha256).hexdigest()


def verify_manifest_hmac(manifest: dict[str, Any], key: bytes) -> None:
    """Verify a manifest's HMAC-SHA256 tag before trusting baseline records."""
    recorded = manifest.get("hmac_sha256")
    if not isinstance(recorded, str) or not _DIGEST.fullmatch(recorded):
        raise ManifestError("manifest lacks a valid hmac_sha256 authentication tag")
    expected = compute_manifest_hmac(manifest, key)
    if not hmac.compare_digest(recorded, expected):
        raise ManifestError("manifest HMAC verification failed (key mismatch or tampered baseline)")


def build_manifest(
    root: Path,
    *,
    exclude_paths: Iterable[Path] = (),
    hmac_key: bytes | None = None,
) -> dict[str, Any]:
    """Build a deterministic SHA-256 manifest for regular files below root."""
    base = resolve_root_directory(root)
    excluded = resolve_excluded_paths(exclude_paths, base)
    records: list[dict[str, Any]] = []
    for path in discover_files(base, excluded=excluded):
        digest = hash_file(path)
        records.append({
            "path": path.relative_to(base).as_posix(),
            "size": digest.size,
            "sha256": digest.sha256,
        })
    manifest: dict[str, Any] = {
        "schema_version": 1,
        "algorithm": "sha256",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "files": records,
    }
    if hmac_key is not None:
        manifest["hmac_sha256"] = compute_manifest_hmac(manifest, hmac_key)
    return manifest


def _validate_manifest(manifest: Any) -> list[dict[str, Any]]:
    if not isinstance(manifest, dict) or manifest.get("schema_version") != 1:
        raise ManifestError("unsupported or invalid manifest schema")
    if manifest.get("algorithm") != "sha256":
        raise ManifestError("manifest must use sha256")
    if "hmac_sha256" in manifest:
        tag = manifest.get("hmac_sha256")
        if not isinstance(tag, str) or not _DIGEST.fullmatch(tag):
            raise ManifestError("manifest contains an invalid hmac_sha256 tag")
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
        if (
            not relative.parts
            or relative.is_absolute()
            or any(part in ("", ".", "..") for part in relative.parts)
            or relative.as_posix() != raw_path
        ):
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
        with tempfile.NamedTemporaryFile(
            "w",
            encoding="utf-8",
            dir=parent,
            prefix=".hashcheck-",
            suffix=".tmp",
            delete=False,
        ) as stream:
            temporary_name = stream.name
            json.dump(manifest, stream, indent=2, sort_keys=True)
            stream.write("\n")
            stream.flush()
            os.fsync(stream.fileno())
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


def load_manifest(path: Path, *, hmac_key: bytes | None = None) -> dict[str, Any]:
    """Read and validate a JSON manifest, optionally enforcing HMAC authenticity."""
    try:
        with Path(path).open("r", encoding="utf-8") as stream:
            manifest = json.load(stream)
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        raise ManifestError("manifest could not be read as valid JSON") from exc
    _validate_manifest(manifest)
    if hmac_key is not None:
        verify_manifest_hmac(manifest, hmac_key)
    return manifest


def verify_manifest(
    root: Path,
    manifest: dict[str, Any],
    *,
    exclude_paths: Iterable[Path] = (),
    hmac_key: bytes | None = None,
) -> dict[str, Any]:
    """Compare a baseline manifest with current files without modifying evidence."""
    base = resolve_root_directory(root)
    records = _validate_manifest(manifest)
    if hmac_key is not None:
        verify_manifest_hmac(manifest, hmac_key)
    excluded = resolve_excluded_paths(exclude_paths, base)
    current_files = discover_files(base, excluded=excluded)
    current_by_relative = {item.relative_to(base).as_posix(): item for item in current_files}
    expected_paths = {item["path"] for item in records}
    results: list[dict[str, Any]] = []

    for record in records:
        relative = record["path"]
        try:
            target = resolve_safe_target(base, relative, ManifestError)
            if target.resolve(strict=False) in excluded:
                continue
            if not target.exists():
                results.append({"path": relative, "status": "missing"})
                continue
            digest = hash_file(target)
            status = (
                "unchanged"
                if digest.size == record["size"] and digest.sha256 == record["sha256"]
                else "changed"
            )
            results.append({
                "path": relative,
                "status": status,
                "expected_sha256": record["sha256"],
                "actual_sha256": digest.sha256,
            })
        except (OSError, HashCheckError, ManifestError):
            results.append({"path": relative, "status": "inaccessible"})

    for relative in sorted(set(current_by_relative) - expected_paths):
        results.append({"path": relative, "status": "new"})

    results.sort(key=lambda item: item["path"])
    statuses = ("unchanged", "changed", "missing", "new", "inaccessible")
    summary = {status: sum(item["status"] == status for item in results) for status in statuses}
    return {
        "schema_version": 1,
        "root": str(base),
        "authenticated": hmac_key is not None,
        "files": results,
        "summary": summary,
        "disclaimer": (
            "A matching SHA-256 digest confirms byte identity against the recorded baseline; "
            "it does not prove file safety, origin authenticity, or an untampered unauthenticated manifest."
        ),
    }
