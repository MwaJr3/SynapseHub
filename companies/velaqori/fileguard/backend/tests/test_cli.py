import json
from pathlib import Path

from app.cli import main


def test_fileguard_cli_baseline_and_scan_detects_changes_without_modifying_files(
    tmp_path: Path, capsys
) -> None:
    monitored = tmp_path / "monitored"
    monitored.mkdir()
    keep = monitored / "keep.txt"
    change = monitored / "change.txt"
    remove = monitored / "remove.txt"
    keep.write_text("unchanged", encoding="utf-8")
    change.write_text("v1", encoding="utf-8")
    remove.write_text("gone", encoding="utf-8")

    baseline = tmp_path / "fileguard-baseline.json"
    assert main(["baseline", str(monitored), str(baseline)]) == 0
    capsys.readouterr()

    # Refuses silent overwrite of trusted baseline
    assert main(["baseline", str(monitored), str(baseline)]) == 2
    capsys.readouterr()

    # Clean scan returns 0
    assert main(["scan", str(baseline), "--json"]) == 0
    clean = json.loads(capsys.readouterr().out)
    assert clean["counts"]["matched"] == 3
    assert clean["findings"] == []

    # Mutate files and verify change/missing/new detection without auto-remediation
    change.write_text("v2-modified", encoding="utf-8")
    remove.unlink()
    added = monitored / "added.txt"
    added.write_text("new-file", encoding="utf-8")

    assert main(["scan", str(baseline), "--json"]) == 1
    report = json.loads(capsys.readouterr().out)
    assert report["counts"] == {"matched": 1, "changed": 1, "missing": 1, "new": 1, "inaccessible": 0}
    assert change.read_text(encoding="utf-8") == "v2-modified"
    assert added.read_text(encoding="utf-8") == "new-file"
