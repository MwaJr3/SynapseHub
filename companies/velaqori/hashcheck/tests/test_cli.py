from pathlib import Path
import json

from app.cli import main


def test_cli_creates_and_verifies_a_manifest(tmp_path: Path, capsys) -> None:
    root = tmp_path / "evidence"
    root.mkdir()
    (root / "sample.txt").write_text("sample", encoding="utf-8")
    manifest = tmp_path / "manifest.json"

    assert main(["manifest", "create", str(root), str(manifest)]) == 0
    capsys.readouterr()
    created = json.loads(manifest.read_text(encoding="utf-8"))
    assert created["files"][0]["path"] == "sample.txt"

    assert main(["manifest", "verify", str(root), str(manifest), "--json"]) == 0
    output = json.loads(capsys.readouterr().out)
    assert output["summary"]["unchanged"] == 1


def test_cli_returns_nonzero_when_integrity_differs(tmp_path: Path) -> None:
    root = tmp_path / "evidence"
    root.mkdir()
    file = root / "sample.txt"
    file.write_text("before", encoding="utf-8")
    manifest = tmp_path / "manifest.json"

    assert main(["manifest", "create", str(root), str(manifest)]) == 0
    file.write_text("after", encoding="utf-8")

    assert main(["manifest", "verify", str(root), str(manifest)]) == 1


def test_cli_hash_command_supports_json(tmp_path: Path, capsys) -> None:
    file = tmp_path / "sample.txt"
    file.write_text("hello", encoding="utf-8")

    assert main(["hash", str(file), "--json"]) == 0
    output = json.loads(capsys.readouterr().out)
    assert output[0]["size"] == 5
    assert len(output[0]["sha256"]) == 64
