"""Tests: intake, custody, duplicates, verification honesty, timelines."""
from __future__ import annotations

import pytest

from app.intake import IntakeError, hash_file
from app.services import EvidenceError, EvidenceStore


@pytest.fixture()
def store(tmp_path):
    return EvidenceStore(str(tmp_path / "e.db"))


def test_collect_and_custody_log(store, tmp_path):
    f = tmp_path / "doc.txt"; f.write_text("important")
    r = store.add_evidence(str(f), "analyst-a")
    assert r["duplicate_of"] is None
    rows = store.conn.execute("SELECT * FROM custody_log").fetchall()
    assert rows[0]["action"] == "collected" and rows[0]["actor"] == "analyst-a"


def test_duplicate_detection_by_content(store, tmp_path):
    a = tmp_path / "a.bin"; a.write_bytes(b"same content")
    b = tmp_path / "copy.bin"; b.write_bytes(b"same content")
    r1 = store.add_evidence(str(a), "analyst")
    r2 = store.add_evidence(str(b), "analyst")
    assert r2["duplicate_of"] == r1["id"]


def test_hash_verification_match_and_mismatch(store, tmp_path):
    f = tmp_path / "doc.txt"; f.write_text("original")
    r = store.add_evidence(str(f), "analyst")
    ok = store.verify_hash(r["id"], "analyst")
    assert ok["match"] is True and "NOT prove" in ok["note"]
    f.write_text("tampered!")
    bad = store.verify_hash(r["id"], "analyst")
    assert bad["match"] is False
    actions = [a["result"] for a in store.report()["actions"]]
    assert any("MISMATCH" in a for a in actions)


def test_source_evidence_read_only(store, tmp_path):
    f = tmp_path / "doc.txt"; f.write_text("original")
    store.add_evidence(str(f), "analyst")
    assert f.read_text() == "original"          # intake never modifies the source


def test_timeline_is_metadata_labelled(store, tmp_path):
    f = tmp_path / "doc.txt"; f.write_text("x")
    r = store.add_evidence(str(f), "analyst")
    store.log_action(r["id"], "review", "analyst", "opened in viewer")
    report = store.report()
    assert len(report["timeline"]) == 2
    assert any("not proof of chronology" in lim for lim in report["limitations"])


def test_errors(store, tmp_path):
    with pytest.raises(IntakeError):
        store.add_evidence(str(tmp_path / "missing"), "x")
    with pytest.raises(EvidenceError):
        store.verify_hash(999, "x")
    with pytest.raises(EvidenceError):
        store.log_action(999, "x", "y")
    f = tmp_path / "d.txt"; f.write_text("x")
    r = store.add_evidence(str(f), "x")
    assert store.search("d.txt")[0]["id"] == r["id"]
    assert hash_file(f) == r["sha256"]


def test_search_includes_supported_text_content_and_line_numbers(store, tmp_path):
    f = tmp_path / "incident.txt"
    f.write_text("ordinary note\nindicator=DEMO-IOC-742\nsecond occurrence DEMO-IOC-742\n", encoding="utf-8")
    evidence = store.add_evidence(str(f), "analyst")

    matches = store.search("demo-ioc-742")

    assert len(matches) == 1
    assert matches[0]["id"] == evidence["id"]
    assert {"field": "content", "line_numbers": [2, 3]} in matches[0]["matches"]


def test_search_skips_oversized_and_unsupported_files(store, tmp_path):
    large = tmp_path / "large.txt"
    large.write_text("needle " * 100, encoding="utf-8")
    binary = tmp_path / "archive.bin"
    binary.write_bytes(b"needle")
    store.add_evidence(str(large), "analyst")
    store.add_evidence(str(binary), "analyst")

    assert store.search("needle", max_bytes=16) == []


def test_search_rejects_empty_query_and_invalid_limits(store):
    with pytest.raises(EvidenceError):
        store.search("  ")
    with pytest.raises(ValueError):
        store.search("needle", max_bytes=0)
