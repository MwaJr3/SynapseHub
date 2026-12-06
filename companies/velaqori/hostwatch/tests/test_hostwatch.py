"""Tests: mockable collectors, scoped observation, alert honesty."""
from __future__ import annotations

from app.collectors import CollectorReport, ProcessSnapshot
from app.files import scan_paths
from app.rules import evaluate


def test_file_observation_and_missing_marker(tmp_path):
    f = tmp_path / "a.txt"; f.write_text("hello")
    facts = scan_paths([str(tmp_path), str(tmp_path / "missing")])
    assert any(fx.path.endswith("a.txt") and fx.size == 5 for fx in facts)
    assert any(fx.size == -1 for fx in facts)          # explicit missing marker


def test_hashing_optional(tmp_path):
    f = tmp_path / "a.txt"; f.write_text("hello")
    assert scan_paths([str(f)], hash_files=True)[0].sha256
    assert scan_paths([str(f)], hash_files=False)[0].sha256 is None


def test_high_memory_alert_is_informational():
    report = CollectorReport("2026-10-24T00:00:00+00:00",
                             [ProcessSnapshot(1, "big", 50.0, 4096.0)])
    alerts = evaluate(report, high_memory_mb=2048.0)
    assert alerts.alerts and alerts.alerts[0].code == "high-memory"
    assert alerts.alerts[0].severity == "informational"


def test_file_change_detection(tmp_path):
    f = tmp_path / "watched.txt"; f.write_text("abc")
    prev_facts = scan_paths([str(f)])
    f.write_text("abcdef")
    report = CollectorReport("2026-10-24T00:01:00+00:00", [], scan_paths([str(f)]))
    alerts = evaluate(report, previous_files={str(f): prev_facts[0]})
    assert any(a.code == "file-changed" for a in alerts.alerts)


def test_unsupported_features_reported():
    report = CollectorReport("2026-10-24T00:00:00+00:00", [], [], ["psutil unavailable: process metadata not collected"])
    alerts = evaluate(report)
    assert any(a.code == "unsupported-feature" for a in alerts.alerts)


def test_disclaimer_honesty():
    payload = evaluate(CollectorReport("2026-10-24T00:00:00+00:00")).to_dict()
    assert "NOT proof of malicious activity" in payload["disclaimer"]
    assert "never terminates processes" in payload["disclaimer"]


# ---- history / baseline -------------------------------------------------------------------------
import json

import pytest

from app import state
from app.cli import main


def codes(prev, paths, hash_files=True):
    cur = CollectorReport("t", [], scan_paths(paths, hash_files=hash_files))
    return {a.code for a in evaluate(cur, previous_files=prev).alerts}


def test_same_size_content_change_needs_hash(tmp_path):
    f = tmp_path / "w.txt"; f.write_text("aaaa")
    prev = {x.path: x for x in scan_paths([str(tmp_path)], hash_files=True)}
    f.write_text("bbbb")
    assert "file-changed" in codes(prev, [str(tmp_path)])
    prev_nohash = {x.path: x for x in scan_paths([str(tmp_path)])}
    f.write_text("cccc")
    c = codes(prev_nohash, [str(tmp_path)], hash_files=False)
    assert "file-changed" not in c            # size-only mode cannot see it; says so instead


def test_added_and_removed_files(tmp_path):
    (tmp_path / "a").write_text("1"); (tmp_path / "b").write_text("2")
    prev = {x.path: x for x in scan_paths([str(tmp_path)])}
    (tmp_path / "b").unlink(); (tmp_path / "c").write_text("3")
    assert {"file-removed", "file-added"} <= codes(prev, [str(tmp_path)])


def test_state_roundtrip_and_corruption(tmp_path):
    facts = scan_paths([str(tmp_path)], hash_files=True)
    p = tmp_path.parent / (tmp_path.name + ".state")
    assert state.load(p) is None
    state.save(p, facts, "t")
    assert (p.stat().st_mode & 0o777) == 0o600
    assert state.load(p).keys() == {f.path for f in facts}
    for bad in ("{broken", "[]", '{"version": 99, "files": []}', '{"version": 1, "files": [{"path": 1}]}'):
        p.write_text(bad)
        with pytest.raises(state.StateError):
            state.load(p)


def test_cli_baseline_flow(tmp_path, capsys):
    watched = tmp_path / "w"; watched.mkdir(); f = watched / "x.txt"; f.write_text("one")
    st = tmp_path / "base.json"
    args = ["--watch", str(watched), "--hash", "--state", str(st), "--json"]
    assert main(args) == 0
    first = json.loads(capsys.readouterr().out)
    assert any(a["code"] == "baseline-created" for a in first["alerts"])
    f.write_text("two!")
    assert main(args) == 0
    second = json.loads(capsys.readouterr().out)
    assert any(a["code"] == "file-changed" for a in second["alerts"])
    assert main(args) == 0                                   # baseline was updated: no repeat alert
    assert not any(a["code"] == "file-changed" for a in json.loads(capsys.readouterr().out)["alerts"])
    f.write_text("three!!")
    fixed = args + ["--no-update-state"]
    for _ in range(2):                                       # fixed baseline keeps alerting
        assert main(fixed) == 0
        assert any(a["code"] == "file-changed" for a in json.loads(capsys.readouterr().out)["alerts"])


def test_cli_corrupt_state_exits_2(tmp_path):
    st = tmp_path / "s.json"; st.write_text("{nope")
    assert main(["--watch", str(tmp_path), "--state", str(st)]) == 2
