"""Tests: mockable collectors, scoped observation, SQLite history, pause/purge controls, alert honesty."""
from __future__ import annotations

import json

from app.cli import main as cli_main
from app.collectors import CollectorReport, ProcessSnapshot
from app.files import scan_paths
from app.rules import evaluate


def test_file_observation_and_missing_marker(tmp_path):
    f = tmp_path / "a.txt"
    f.write_text("hello", encoding="utf-8")
    facts = scan_paths([str(tmp_path), str(tmp_path / "missing")])
    assert any(fx.path.endswith("a.txt") and fx.size == 5 for fx in facts)
    assert any(fx.size == -1 for fx in facts)


def test_hashing_optional(tmp_path):
    f = tmp_path / "a.txt"
    f.write_text("hello", encoding="utf-8")
    assert scan_paths([str(f)], hash_files=True)[0].sha256
    assert scan_paths([str(f)], hash_files=False)[0].sha256 is None


def test_high_memory_alert_is_informational():
    report = CollectorReport(
        "2026-10-24T00:00:00+00:00",
        [ProcessSnapshot(1, "big", 50.0, 4096.0)],
    )
    alerts = evaluate(report, high_memory_mb=2048.0)
    assert alerts.alerts and alerts.alerts[0].code == "high-memory"
    assert alerts.alerts[0].severity == "informational"


def test_file_change_and_hash_detection(tmp_path):
    f = tmp_path / "watched.txt"
    f.write_text("abc", encoding="utf-8")
    prev_facts = scan_paths([str(f)], hash_files=True)
    f.write_text("xyz", encoding="utf-8")  # same size, different SHA-256
    report = CollectorReport("2026-10-24T00:01:00+00:00", [], scan_paths([str(f)], hash_files=True))
    alerts = evaluate(report, previous_files={str(f): prev_facts[0]})
    assert any(a.code == "file-hash-changed" for a in alerts.alerts)


def test_sqlite_history_pause_enable_timeline_report_and_purge(tmp_path, capsys):
    watched_dir = tmp_path / "watched"
    watched_dir.mkdir()
    target = watched_dir / "config.ini"
    target.write_text("mode=safe\n", encoding="utf-8")
    db_file = tmp_path / "hostwatch.db"

    # Initial observation
    assert cli_main(["--db", str(db_file), "--watch", str(watched_dir), "--hash", "--json"]) == 0
    first = json.loads(capsys.readouterr().out)
    assert first["observation_id"] == 1

    # Modify file + create new file -> cross-run detection via SQLite
    target.write_text("mode=changed\n", encoding="utf-8")
    (watched_dir / "new.ini").write_text("extra=1\n", encoding="utf-8")
    assert cli_main(["--db", str(db_file), "--watch", str(watched_dir), "--hash", "--json"]) == 0
    second = json.loads(capsys.readouterr().out)
    codes = {a["code"] for a in second["alerts"]}
    assert {"file-hash-changed", "file-created"} <= codes

    # Pause monitoring -> no new observation recorded
    assert cli_main(["--db", str(db_file), "--disable", "--json"]) == 0
    capsys.readouterr()
    assert cli_main(["--db", str(db_file), "--watch", str(watched_dir), "--json"]) == 0
    paused = json.loads(capsys.readouterr().out)
    assert paused["status"] == "paused"

    # Re-enable, inspect report, then purge collected monitoring data
    assert cli_main(["--db", str(db_file), "--enable", "--json"]) == 0
    capsys.readouterr()
    assert cli_main(["--db", str(db_file), "--report", "--json"]) == 0
    rep = json.loads(capsys.readouterr().out)
    assert rep["observations_recorded"] == 2
    assert rep["total_alerts"] >= 2

    assert cli_main(["--db", str(db_file), "--purge", "--json"]) == 0
    purged = json.loads(capsys.readouterr().out)
    assert purged["purged_observations"] == 2


def test_unsupported_features_reported():
    report = CollectorReport(
        "2026-10-24T00:00:00+00:00",
        [],
        [],
        ["psutil unavailable: process metadata not collected"],
    )
    alerts = evaluate(report)
    assert any(a.code == "unsupported-feature" for a in alerts.alerts)


def test_disclaimer_honesty():
    payload = evaluate(CollectorReport("2026-10-24T00:00:00+00:00")).to_dict()
    assert "NOT proof of malicious activity" in payload["disclaimer"]
    assert "never terminates processes" in payload["disclaimer"]
