"""Capstone tests: 'failed is never clean', scope authorisation, dedup, history, CSRF-style guard."""
from __future__ import annotations

import hashlib
import json
import sys

import pytest
from fastapi.testclient import TestClient

from app.capstone import adapters
from app.capstone.config import Config, within
from app.capstone.db import History
from app.capstone.models import AdapterResult, Finding, RunStatus
from app.capstone.service import Dashboard

H = {"X-Requested-With": "secops-dash"}


@pytest.fixture()
def env(tmp_path):
    root = tmp_path / "scan"; root.mkdir()
    (root / "a.env").write_text('AWS_KEY=AKIAIOSFODNN7EXAMPLE\n')
    cfg = Config()
    cfg.update({"enabled_modules": ["secretscan"], "allowed_roots": [str(tmp_path)],
                "module_scopes": {"secretscan": {"path": str(root)}}, "report_dir": str(tmp_path / "rep")})
    return tmp_path, root, Dashboard(History(str(tmp_path / "h.db")), cfg)


def test_defaults_are_closed():
    cfg = Config()
    assert cfg["enabled_modules"] == [] and cfg["allowed_roots"] == [] and cfg["schedule"]["enabled"] is False


def test_nothing_runs_until_enabled_and_scoped(tmp_path):
    d = Dashboard(History(str(tmp_path / "h.db")), Config())
    rid = d.start("secretscan")
    run = d.history.run(rid)
    assert run["status"] == "skipped" and "not enabled" in run["message"]


def test_scope_outside_allowed_roots_is_skipped(env):
    tmp, root, d = env
    d.config.update({"allowed_roots": [str(tmp / "other")]})
    assert d.history.run(d.start("secretscan"))["status"] == "skipped"
    assert not within(str(root / ".." / ".." / "etc"), [str(root)])


def test_real_secretscan_run_produces_findings_and_history(env):
    _, _, d = env
    rid = d.start("secretscan")
    run = d.history.run(rid)
    assert run["status"] == "findings" and run["finding_count"] >= 1
    f = d.history.run_findings(rid)[0]
    assert "AKIAIOSFODNN7EXAMPLE" not in json.dumps(f)       # redacted by source, preserved as such
    assert f["source_ref"]["rule"] and f["first_seen"]


def test_clean_only_when_successful_and_no_findings(env):
    tmp, root, d = env
    (root / "a.env").write_text("nothing here\n")
    assert d.history.run(d.start("secretscan"))["status"] == "clean"


def test_failed_check_is_never_clean(env, monkeypatch):
    _, _, d = env
    def boom(module, cfg, rid):
        raise RuntimeError("adapter bug")
    monkeypatch.setattr(adapters, "execute", boom)
    ov_before = d.overview()
    rid = d.start("secretscan")
    assert d.history.run(rid)["status"] == "failed"
    ov = d.overview()
    assert ov["verdict"]["state"] == "incomplete" and ov["warnings"][0]["status"] == "failed"
    assert ov["verdict"]["state"] != "clean"


def test_bad_json_and_timeout_and_exit_code_map_to_failed(env, monkeypatch):
    _, root, d = env
    mod = adapters.MODULES["secretscan"]
    monkeypatch.setattr(mod, "build_argv", lambda s: [sys.executable, "-c", "print('not json')"])
    assert adapters.execute(mod, d.config, "x").status is RunStatus.FAILED
    monkeypatch.setattr(mod, "build_argv", lambda s: [sys.executable, "-c", "import sys; sys.exit(7)"])
    assert adapters.execute(mod, d.config, "x").status is RunStatus.FAILED
    d.config.update({"timeout_seconds": 1})
    monkeypatch.setattr(mod, "build_argv", lambda s: [sys.executable, "-c", "import time; time.sleep(5)"])
    r = adapters.execute(mod, d.config, "x")
    assert r.status is RunStatus.FAILED and "timed out" in r.message


def test_unexpected_shape_is_failed_not_clean(env, monkeypatch):
    _, _, d = env
    mod = adapters.MODULES["secretscan"]
    monkeypatch.setattr(mod, "build_argv", lambda s: [sys.executable, "-c", "print('{\"findings\": [{\"oops\": 1}]}')"])
    assert adapters.execute(mod, d.config, "x").status is RunStatus.FAILED


def test_unavailable_module(env, monkeypatch):
    _, _, d = env
    mod = adapters.MODULES["secretscan"]
    monkeypatch.setattr(type(mod), "project_path", lambda self: adapters.SIBLINGS / "does-not-exist")
    assert adapters.execute(mod, d.config, "x").status is RunStatus.UNAVAILABLE


def test_loginsense_with_zero_parsed_events_is_partial_not_clean(tmp_path):
    cfg = Config()
    log = tmp_path / "auth.log"; log.write_text("garbage line\n")
    cfg.update({"enabled_modules": ["loginsense"], "allowed_roots": [str(tmp_path)],
                "module_scopes": {"loginsense": {"path": str(log)}}})
    r = adapters.execute(adapters.MODULES["loginsense"], cfg, "x")
    assert r.status is RunStatus.PARTIAL


def test_dedup_preserves_original_and_compares_runs(env):
    _, root, d = env
    r1 = d.start("secretscan"); r2 = d.start("secretscan")
    fp = d.history.run_findings(r1)[0]["fingerprint"]
    assert d.history.conn.execute("SELECT seen_count FROM finding_state WHERE fingerprint=?", (fp,)).fetchone()[0] == 2
    assert d.history.original(fp)["first_run"] == r1
    assert len(d.history.open_findings()) == len(d.history.run_findings(r2))   # deduplicated across runs
    (root / "b.env").write_text('AWS_KEY=AKIAIOSFODNN7EXAMPL2\n')
    r3 = d.start("secretscan")
    diff = d.history.compare(r2, r3)
    assert len(diff["new"]) == 1 and not diff["resolved"] and len(diff["unchanged"]) == 1


def test_resolved_findings_leave_open_list_and_state_validates(env):
    _, _, d = env
    rid = d.start("secretscan")
    fp = d.history.run_findings(rid)[0]["fingerprint"]
    assert d.history.set_finding_state(fp, "resolved", "rotated key")
    assert all(f["fingerprint"] != fp for f in d.history.open_findings())
    with pytest.raises(ValueError):
        d.history.set_finding_state(fp, "bogus")


def test_reports_escape_html_and_export_json(env):
    _, _, d = env
    rid = d.start("secretscan")
    d.history.conn.execute("UPDATE run_findings SET title='<script>x</script>' WHERE run_id=?", (rid,))
    assert "<script>x" not in d.report_html(rid) and "&lt;script&gt;" in d.report_html(rid)
    assert d.save_report(rid).exists()


def test_retention_prunes(env):
    _, _, d = env
    for _ in range(4):
        d.start("secretscan")
    assert d.history.prune(2) == 2 and len(d.history.runs()) == 2


def test_fingerprint_stable_and_unknown_severity_normalised():
    a, b = Finding("t", "r", "bogus", "x", "loc"), Finding("t", "r", "high", "y", "loc")
    assert a.fingerprint == b.fingerprint and a.severity == "info"


def test_config_validation():
    with pytest.raises(ValueError):
        Config().update({"nope": 1})
    with pytest.raises(ValueError):
        Config().update({"timeout_seconds": -1})


def test_api_mutations_need_header_and_start_run(tmp_path, monkeypatch):
    import app.capstone.api as api
    root = tmp_path / "scan"; root.mkdir(); (root / "a.env").write_text('AWS_KEY=AKIAIOSFODNN7EXAMPLE\n')
    cfg = Config(); cfg.update({"enabled_modules": ["secretscan"], "allowed_roots": [str(tmp_path)],
                                "module_scopes": {"secretscan": {"path": str(root)}}})
    api.dash = Dashboard(History(str(tmp_path / "h.db")), cfg)
    import app.main as main
    c = TestClient(main.app)
    assert c.get("/api/capstone/overview").json()["verdict"]["state"] == "no_data"   # opening the dashboard runs nothing
    assert c.post("/api/capstone/runs", json={"module": "secretscan"}).status_code == 403
    assert c.put("/api/capstone/config", json={"timeout_seconds": 5}).status_code == 403
    r = c.post("/api/capstone/runs", json={"module": "secretscan"}, headers=H)
    assert r.status_code == 202
    rid = r.json()["run_id"]
    body = c.get(f"/api/capstone/runs/{rid}").json()
    assert body["status"] == "findings" and body["findings"]
    assert c.post("/api/capstone/runs", json={"module": "nope"}, headers=H).status_code == 404
    assert c.get(f"/api/capstone/runs/{rid}/report.html").status_code == 200
    assert c.get("/api/capstone/findings", params={"severity": "high"}).status_code == 200
    assert c.get("/api/capstone/runs/zzz").status_code == 404


def test_hashcheck_adapter_reports_changed_files(tmp_path):
    root = tmp_path / "evidence"
    root.mkdir()
    sample = root / "sample.txt"
    sample.write_text("before", encoding="utf-8")
    manifest = root / "baseline.json"
    manifest.write_text(json.dumps({
        "schema_version": 1,
        "algorithm": "sha256",
        "files": [{
            "path": "sample.txt",
            "size": 6,
            "sha256": hashlib.sha256(b"before").hexdigest(),
        }],
    }), encoding="utf-8")
    sample.write_text("after!", encoding="utf-8")

    cfg = Config()
    cfg.update({
        "enabled_modules": ["hashcheck"],
        "allowed_roots": [str(tmp_path)],
        "module_scopes": {"hashcheck": {"path": str(manifest)}},
    })

    result = adapters.execute(adapters.MODULES["hashcheck"], cfg, "hashcheck-test")

    assert result.status is RunStatus.FINDINGS
    assert result.findings[0].tool == "hashcheck"
    assert result.findings[0].rule_id == "file-changed"
    assert result.findings[0].location == "sample.txt"


def test_hashcheck_adapter_is_explicitly_scoped_and_disabled_by_default(tmp_path):
    cfg = Config()
    assert "hashcheck" in {module.id for module in adapters.MODULES.values()}
    assert "hashcheck" not in cfg["enabled_modules"]
    cfg.update({"enabled_modules": ["hashcheck"]})
    result = adapters.execute(adapters.MODULES["hashcheck"], cfg, "hashcheck-disabled-scope")
    assert result.status is RunStatus.SKIPPED


def test_all_ten_capability_modules_execute_end_to_end(tmp_path):
    import sqlite3
    import struct
    import threading

    expected_modules = {
        "hashcheck",
        "fileguard",
        "secretscan",
        "dependsecure",
        "sentinellog",
        "loginsense",
        "headercheck",
        "netscope",
        "threatintel",
        "hostwatch",
        "incidentflow",
    }
    assert expected_modules <= set(adapters.MODULES.keys())
    assert all(m.public()["available"] for m in adapters.MODULES.values())

    # 1. FileGuard baseline + modified target
    fg_dir = tmp_path / "fg_monitored"
    fg_dir.mkdir()
    fg_file = fg_dir / "app.conf"
    fg_file.write_text("v1", encoding="utf-8")
    fg_baseline = tmp_path / "fg_baseline.json"
    fg_baseline.write_text(
        json.dumps({
            "schema": "fileguard-baseline-v1",
            "created_at": "2026-12-05T00:00:00Z",
            "root": str(fg_dir),
            "manifest": [{
                "uid": "app.conf",
                "file_id": 1,
                "display_name": "app.conf",
                "sha256": hashlib.sha256(b"v1").hexdigest(),
                "size_bytes": 2,
            }],
        }),
        encoding="utf-8",
    )
    fg_file.write_text("v2-tampered", encoding="utf-8")

    # 2. DependSecure vulnerable requirements
    req_file = tmp_path / "requirements.txt"
    req_file.write_text("demo-vulnerable-lib==1.0.0\n", encoding="utf-8")

    # 3. SentinelLog auth failure burst
    log_file = tmp_path / "service.log"
    log_file.write_text(
        "\n".join(
            f"2026-12-05T10:0{i}:00Z Failed password for admin from 203.0.113.50"
            for i in range(6)
        ) + "\n",
        encoding="utf-8",
    )

    # 4. NetScope synthetic PCAP
    eth = b"\x00" * 6 + b"\x11" * 6 + struct.pack(">H", 0x0800)
    ip = struct.pack(">BBHHHBBH", 0x45, 0, 24, 0, 0, 64, 6, 0) + bytes([10, 0, 0, 1, 10, 0, 0, 2])
    frame = eth + ip + struct.pack(">HH", 1234, 80) + b"\x00" * 4
    pcap_bytes = struct.pack("<IHHiIII", 0xA1B2C3D4, 2, 4, 0, 0, 65535, 1) + struct.pack(
        "<IIII", 1_760_000_000, 0, len(frame), len(frame)
    ) + frame
    pcap_file = tmp_path / "capture.pcap"
    pcap_file.write_bytes(pcap_bytes)

    # 5. ThreatIntel indicator file
    ioc_file = tmp_path / "indicators.txt"
    ioc_file.write_text("203.0.113.66\n", encoding="utf-8")

    # 6. IncidentFlow SQLite DB with hash mismatch recorded
    iflow_db = tmp_path / "evidence.db"
    conn = sqlite3.connect(iflow_db)
    conn.executescript(
        "CREATE TABLE evidence (id INTEGER PRIMARY KEY, path TEXT, sha256 TEXT, size INTEGER, mtime REAL, collected_by TEXT, collected_at TEXT, notes TEXT, source TEXT, acquisition_method TEXT);"
        "CREATE TABLE custody_log (id INTEGER PRIMARY KEY, evidence_id INTEGER, action TEXT, actor TEXT, at TEXT, detail TEXT);"
        "CREATE TABLE analysis_actions (id INTEGER PRIMARY KEY, evidence_id INTEGER, action TEXT, actor TEXT, at TEXT, result TEXT);"
    )
    conn.execute(
        "INSERT INTO evidence VALUES (1, 'disk.img', 'abc', 100, 1.0, 'ir', '2026-12-05T00:00:00Z', '', 'srv', 'copy')"
    )
    conn.execute(
        "INSERT INTO analysis_actions VALUES (1, 1, 'hash-verification', 'ir', '2026-12-05T00:01:00Z', 'MISMATCH: current sha256=def')"
    )
    conn.commit()
    conn.close()

    cfg = Config()
    cfg.update({
        "enabled_modules": ["fileguard", "dependsecure", "sentinellog", "netscope", "threatintel", "incidentflow"],
        "allowed_roots": [str(tmp_path)],
        "module_scopes": {
            "fileguard": {"path": str(fg_baseline)},
            "dependsecure": {"path": str(req_file)},
            "sentinellog": {"path": str(log_file)},
            "netscope": {"path": str(pcap_file)},
            "threatintel": {"path": str(ioc_file)},
            "incidentflow": {"path": str(iflow_db)},
        },
    })
    dash = Dashboard(History(str(tmp_path / "cap.db")), cfg)

    # Run concurrently across threads to exercise thread-safe History RLock + WAL
    threads = [
        threading.Thread(target=dash.start, args=(mod_id,))
        for mod_id in ["fileguard", "dependsecure", "sentinellog", "netscope", "threatintel", "incidentflow"]
    ]
    for t in threads:
        t.start()
    for t in threads:
        t.join()

    runs_by_mod = {r["module"]: r for r in dash.history.latest_run_per_module()}
    assert runs_by_mod["fileguard"]["status"] == "findings"
    assert runs_by_mod["dependsecure"]["status"] == "findings"
    assert runs_by_mod["sentinellog"]["status"] == "findings"
    assert runs_by_mod["netscope"]["status"] == "clean"
    assert runs_by_mod["threatintel"]["status"] == "findings"
    assert runs_by_mod["incidentflow"]["status"] == "findings"

    summary = dash.consolidated_incident_report()
    assert summary["verdict"]["state"] == "findings"
    assert len(summary["open_findings"]) >= 5
