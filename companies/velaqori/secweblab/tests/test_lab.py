"""In-process security-lab regression tests; no network listener is started."""
import json

from app.cli import main
from app.training import run_lab


def test_vulnerable_fixture_exposes_repeatable_security_findings():
    result = run_lab("vulnerable")

    assert result["status"] == "findings"
    failed = {item["test_case"] for item in result["findings"]}
    assert {
        "document_authorization",
        "admin_authorization",
        "input_validation",
        "generic_auth_errors",
        "security_headers",
        "security_audit_logging",
    } <= failed


def test_hardened_fixture_passes_the_same_security_checks():
    result = run_lab("hardened")

    assert result["status"] == "passed"
    assert result["findings"] == []
    assert all(check["passed"] for check in result["checks"])


def test_cli_runs_local_lab_and_emits_json(capsys):
    exit_code = main(["--lab", "both", "--json"])
    output = json.loads(capsys.readouterr().out)

    assert exit_code == 1
    assert [item["fixture"] for item in output["runs"]] == ["vulnerable", "hardened"]
    assert output["runs"][0]["status"] == "findings"
    assert output["runs"][1]["status"] == "passed"


def test_cli_refuses_external_urls_and_symlinks(tmp_path, capsys):
    assert main(["https://example.com/login"]) == 2
    assert "refuses external or remote URLs" in capsys.readouterr().err

    sample = tmp_path / "sample.py"
    sample.write_text("x = 1\n", encoding="utf-8")
    link = tmp_path / "link.py"
    link.symlink_to(sample)
    assert main([str(link)]) == 2
    assert "symbolic links" in capsys.readouterr().err
