import json
from pathlib import Path
from types import SimpleNamespace

from app.cli import audit_manifest_file, main


def test_dependsecure_cli_offline_advisories_and_clean_vs_findings(tmp_path: Path, capsys) -> None:
    feed = Path(__file__).resolve().parent.parent / "examples" / "synthetic_advisories.json"
    vuln_req = tmp_path / "requirements.txt"
    vuln_req.write_text("demo-vulnerable-lib==1.0.0\n", encoding="utf-8")

    assert main([str(vuln_req), "--offline-advisories", str(feed), "--json"]) == 1
    vuln_report = json.loads(capsys.readouterr().out)
    assert vuln_report["status"] == "completed"
    assert vuln_report["findings"][0]["advisory_id"] == "SYN-ADV-2026-0001"

    clean_req = tmp_path / "clean.txt"
    clean_req.write_text("demo-vulnerable-lib==1.0.2\n", encoding="utf-8")
    assert main([str(clean_req), "--offline-advisories", str(feed), "--json"]) == 0
    clean_report = json.loads(capsys.readouterr().out)
    assert clean_report["status"] == "completed"
    assert clean_report["findings"] == []


def test_dependsecure_cli_never_reports_failed_audit_as_clean(tmp_path: Path) -> None:
    req = tmp_path / "requirements.txt"
    req.write_text("requests==2.32.0\n", encoding="utf-8")

    def failing_runner(_args, _timeout):
        return SimpleNamespace(returncode=2, stdout="", stderr="ConnectionError: offline")

    report = audit_manifest_file(req, runner=failing_runner)
    assert report["status"] == "failed"
    assert "offline" in report["error"].lower()
