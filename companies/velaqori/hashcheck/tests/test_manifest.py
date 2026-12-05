from pathlib import Path
import json

import pytest

from app.hashing import HashCheckError
from app.manifest import (
    ManifestError,
    build_manifest,
    load_manifest,
    verify_manifest,
    write_manifest,
)


def test_manifest_streams_and_records_relative_paths(tmp_path: Path) -> None:
    root = tmp_path / "evidence"
    root.mkdir()
    (root / "a.txt").write_text("alpha", encoding="utf-8")
    nested = root / "nested"
    nested.mkdir()
    (nested / "b.txt").write_text("beta", encoding="utf-8")

    manifest = build_manifest(root)

    assert manifest["schema_version"] == 1
    assert manifest["algorithm"] == "sha256"
    assert [item["path"] for item in manifest["files"]] == ["a.txt", "nested/b.txt"]
    assert all(len(item["sha256"]) == 64 for item in manifest["files"])


def test_manifest_write_and_load_round_trip(tmp_path: Path) -> None:
    root = tmp_path / "evidence"
    root.mkdir()
    (root / "record.txt").write_text("record", encoding="utf-8")
    destination = tmp_path / "baseline.json"

    write_manifest(build_manifest(root), destination)
    loaded = load_manifest(destination)

    assert loaded["files"][0]["path"] == "record.txt"
    assert loaded["files"][0]["size"] == 6


def test_verify_reports_unchanged_changed_missing_and_new_files(tmp_path: Path) -> None:
    root = tmp_path / "evidence"
    root.mkdir()
    (root / "same.txt").write_text("same", encoding="utf-8")
    (root / "changed.txt").write_text("before", encoding="utf-8")
    (root / "missing.txt").write_text("gone", encoding="utf-8")
    manifest = build_manifest(root)

    (root / "changed.txt").write_text("after", encoding="utf-8")
    (root / "missing.txt").unlink()
    (root / "new.txt").write_text("new", encoding="utf-8")

    report = verify_manifest(root, manifest)

    statuses = {item["path"]: item["status"] for item in report["files"]}
    assert statuses == {
        "changed.txt": "changed",
        "missing.txt": "missing",
        "same.txt": "unchanged",
        "new.txt": "new",
    }
    assert report["summary"] == {
        "unchanged": 1, "changed": 1, "missing": 1, "new": 1, "inaccessible": 0
    }


def test_manifest_rejects_path_traversal_and_absolute_paths() -> None:
    for unsafe in ("../outside.txt", "/etc/passwd", "nested/../../outside.txt", "."):
        manifest = {"schema_version": 1, "algorithm": "sha256", "files": [
            {"path": unsafe, "size": 1, "sha256": "a" * 64}
        ]}
        with pytest.raises(ManifestError):
            verify_manifest(Path("."), manifest)


def test_manifest_rejects_duplicate_paths_and_invalid_digests() -> None:
    duplicate = {"schema_version": 1, "algorithm": "sha256", "files": [
        {"path": "a.txt", "size": 1, "sha256": "a" * 64},
        {"path": "a.txt", "size": 1, "sha256": "a" * 64},
    ]}
    bad_digest = {"schema_version": 1, "algorithm": "sha256", "files": [
        {"path": "a.txt", "size": 1, "sha256": "not-a-hash"}
    ]}
    with pytest.raises(ManifestError):
        verify_manifest(Path("."), duplicate)
    with pytest.raises(ManifestError):
        verify_manifest(Path("."), bad_digest)


def test_manifest_excludes_its_own_output_when_requested(tmp_path: Path) -> None:
    root = tmp_path / "evidence"
    root.mkdir()
    (root / "a.txt").write_text("alpha", encoding="utf-8")
    destination = root / "manifest.json"

    write_manifest(build_manifest(root, exclude_paths=[destination]), destination)
    loaded = load_manifest(destination)

    assert [item["path"] for item in loaded["files"]] == ["a.txt"]
    assert "manifest.json" not in {item["path"] for item in loaded["files"]}


def test_manifest_writer_refuses_to_overwrite_existing_files(tmp_path: Path) -> None:
    root = tmp_path / "evidence"
    root.mkdir()
    (root / "a.txt").write_text("alpha", encoding="utf-8")
    destination = tmp_path / "baseline.json"
    write_manifest(build_manifest(root), destination)
    original = destination.read_bytes()

    with pytest.raises(HashCheckError):
        write_manifest(build_manifest(root), destination)

    assert destination.read_bytes() == original
