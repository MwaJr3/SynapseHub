from pathlib import Path
import hashlib

import pytest

from app.hashing import HashCheckError, hash_file


def test_hash_file_matches_sha256_for_known_content(tmp_path: Path) -> None:
    source = tmp_path / "evidence.bin"
    source.write_bytes(b"SynapseHub integrity evidence\x00\x01")

    result = hash_file(source, chunk_size=4)

    assert result.path == source
    assert result.size == source.stat().st_size
    assert result.sha256 == hashlib.sha256(source.read_bytes()).hexdigest()


def test_hash_file_supports_empty_files(tmp_path: Path) -> None:
    source = tmp_path / "empty"
    source.touch()

    result = hash_file(source)

    assert result.size == 0
    assert result.sha256 == hashlib.sha256(b"").hexdigest()


def test_hash_file_rejects_missing_and_non_regular_inputs(tmp_path: Path) -> None:
    with pytest.raises(HashCheckError):
        hash_file(tmp_path / "missing")

    directory = tmp_path / "directory"
    directory.mkdir()
    with pytest.raises(HashCheckError):
        hash_file(directory)


def test_hash_file_does_not_follow_symlinks(tmp_path: Path) -> None:
    target = tmp_path / "target.txt"
    target.write_text("do not follow", encoding="utf-8")
    link = tmp_path / "link.txt"
    try:
        link.symlink_to(target)
    except (OSError, NotImplementedError):
        pytest.skip("symlinks are unavailable on this platform")

    with pytest.raises(HashCheckError):
        hash_file(link)


def test_hash_file_rejects_invalid_chunk_sizes(tmp_path: Path) -> None:
    source = tmp_path / "sample"
    source.write_text("sample", encoding="utf-8")
    for chunk_size in (0, -1, 1.5, True):
        with pytest.raises(ValueError):
            hash_file(source, chunk_size=chunk_size)
