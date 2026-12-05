import os

from app.dirscan import compare, main, snapshot


def test_detects_added_removed_modified_and_symlink_not_followed(tmp_path):
    d = tmp_path / "d"; d.mkdir()
    (d / "a.txt").write_text("one"); (d / "b.txt").write_text("two")
    outside = tmp_path / "secret.txt"; outside.write_text("outside")
    os.symlink(outside, d / "link")
    base = snapshot(d)
    assert base["files"]["link"]["type"] == "symlink" and "sha256" not in base["files"]["link"]
    (d / "a.txt").write_text("CHANGED"); (d / "b.txt").unlink(); (d / "c.txt").write_text("new")
    diff = compare(base, snapshot(d))
    assert diff["modified"] == ["a.txt"] and diff["removed"] == ["b.txt"] and diff["added"] == ["c.txt"]


def test_exit_codes_clean_drift_and_incomplete(tmp_path, capsys):
    d = tmp_path / "d"; d.mkdir(); (d / "a.txt").write_text("x")
    base = tmp_path / "base.json"
    assert main(["baseline", str(d), str(base)]) == 0
    assert main(["check", str(d), str(base)]) == 0
    (d / "a.txt").write_text("y")
    assert main(["check", str(d), str(base)]) == 1
    assert main(["check", str(tmp_path / "nope"), str(base)]) == 2           # cannot scan -> not "clean"
    base.write_text("{not json")
    assert main(["check", str(d), str(base)]) == 2


def test_unreadable_file_is_unverifiable_not_unchanged(tmp_path):
    d = tmp_path / "d"; d.mkdir(); f = d / "a.txt"; f.write_text("x")
    base = snapshot(d)
    cur = snapshot(d); cur["files"]["a.txt"] = {"type": "unreadable", "reason": "PermissionError"}
    assert compare(base, cur)["unverifiable"] == ["a.txt"]


def test_file_cap_refuses_partial_scan(tmp_path):
    import pytest
    from app.dirscan import ScanError
    d = tmp_path / "d"; d.mkdir()
    for i in range(3):
        (d / f"{i}.txt").write_text("x")
    with pytest.raises(ScanError):
        snapshot(d, max_files=2)
