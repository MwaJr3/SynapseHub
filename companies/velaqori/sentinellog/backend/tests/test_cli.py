import json
from pathlib import Path

from app.cli import main


def test_sentinellog_cli_exports_json_and_html_and_redacts_secrets(tmp_path: Path, capsys) -> None:
    log_file = tmp_path / "auth.log"
    log_file.write_text(
        "\n".join([
            f"2026-11-10T08:0{i}:00ZFailed password for alice from 203.0.113.9 token=SYNTHETIC-SECRET-TOKEN-999"
            if False
            else f"2026-11-10T08:0{i}:00Z Failed password for alice from 203.0.113.9 token=SYNTHETIC-SECRET-TOKEN-999"
            for i in range(6)
        ])
        + "\n2026-11-10T08:09:00Z Accepted password for alice from 203.0.113.9\n",
        encoding="utf-8",
    )
    html_out = tmp_path / "report.html"

    rc = main([str(log_file), "--json", "--html", str(html_out)])
    raw_out = capsys.readouterr().out
    payload = json.loads(raw_out)

    assert rc == 1
    assert payload["counts"]["failed_logins"] == 6
    assert payload["counts"]["successful_logins"] == 1
    assert payload["findings"]
    assert "SYNTHETIC-SECRET-TOKEN-999" not in raw_out
    assert html_out.is_file()
    assert "SYNTHETIC-SECRET-TOKEN-999" not in html_out.read_text(encoding="utf-8")


def test_sentinellog_cli_clean_log_and_missing_file_exit_codes(tmp_path: Path, capsys) -> None:
    clean_log = tmp_path / "clean.log"
    clean_log.write_text("2026-11-10T09:00:00Z Accepted password for bob from 198.51.100.4\n", encoding="utf-8")

    assert main([str(clean_log), "--json"]) == 0
    payload = json.loads(capsys.readouterr().out)
    assert payload["findings"] == []

    assert main([str(tmp_path / "missing.log")]) == 2
