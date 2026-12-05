import hashlib
import json
from pathlib import Path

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
    assert "disclaimer" in output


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


def test_cli_compare_distinguishes_match_mismatch_and_missing(tmp_path: Path, capsys) -> None:
    file = tmp_path / "artifact.bin"
    file.write_bytes(b"deterministic-payload")
    expected = hashlib.sha256(b"deterministic-payload").hexdigest()

    assert main(["compare", str(file), expected, "--json"]) == 0
    matched = json.loads(capsys.readouterr().out)
    assert matched["matched"] is True
    assert matched["status"] == "matched"

    assert main(["compare", str(file), "0" * 64, "--json"]) == 1
    mismatch = json.loads(capsys.readouterr().out)
    assert mismatch["matched"] is False
    assert mismatch["status"] == "mismatch"

    # Missing file returns exit code 2 (operational error), never 0 or 1
    assert main(["compare", str(tmp_path / "missing.bin"), expected]) == 2
    assert main(["compare", str(file), "not-a-sha256"]) == 2


def test_cli_hmac_authenticated_manifest_detects_baseline_tampering(
    tmp_path: Path, monkeypatch, capsys
) -> None:
    root = tmp_path / "evidence"
    root.mkdir()
    target = root / "config.ini"
    target.write_text("mode=safe\n", encoding="utf-8")
    manifest = tmp_path / "signed-baseline.json"
    monkeypatch.setenv("SYNTHETIC_HMAC_KEY", "synthetic-test-hmac-key-2026")

    assert (
        main(["manifest", "create", str(root), str(manifest), "--hmac-key-env", "SYNTHETIC_HMAC_KEY"])
        == 0
    )
    capsys.readouterr()

    assert (
        main([
            "manifest",
            "verify",
            str(root),
            str(manifest),
            "--hmac-key-env",
            "SYNTHETIC_HMAC_KEY",
            "--json",
        ])
        == 0
    )
    verified = json.loads(capsys.readouterr().out)
    assert verified["authenticated"] is True

    # Simulate an attacker altering both the file AND the JSON manifest without knowing the HMAC key
    target.write_text("mode=tampered\n", encoding="utf-8")
    tampered_doc = json.loads(manifest.read_text(encoding="utf-8"))
    tampered_doc["files"][0]["sha256"] = hashlib.sha256(b"mode=tampered\n").hexdigest()
    tampered_doc["files"][0]["size"] = len(b"mode=tampered\n")
    manifest.write_text(json.dumps(tampered_doc), encoding="utf-8")

    assert (
        main([
            "manifest",
            "verify",
            str(root),
            str(manifest),
            "--hmac-key-env",
            "SYNTHETIC_HMAC_KEY",
        ])
        == 2
    )
    err = capsys.readouterr().err
    assert "HMAC verification failed" in err
    assert "synthetic-test-hmac-key-2026" not in err
