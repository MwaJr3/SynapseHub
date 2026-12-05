import hashlib

from app.cli import main
from app.core import HashError, digest_file, verify, verify_manifest
import pytest


def test_digest_matches_hashlib_and_streams(tmp_path):
    f = tmp_path / "a.bin"; f.write_bytes(b"hello" * 100000)
    assert digest_file(f) == hashlib.sha256(b"hello" * 100000).hexdigest()


def test_verify_match_mismatch_and_case_insensitive(tmp_path):
    f = tmp_path / "a"; f.write_bytes(b"x")
    good = hashlib.sha256(b"x").hexdigest()
    assert verify(str(f), good.upper()).status == "match"
    assert verify(str(f), "0" * 64).status == "mismatch"


def test_weak_algorithms_refused_unless_allowed(tmp_path):
    f = tmp_path / "a"; f.write_bytes(b"x")
    md5 = hashlib.md5(b"x").hexdigest()
    assert verify(str(f), md5).status == "error"                       # inferred md5, refused
    assert verify(str(f), md5, allow_weak=True).status == "match"
    with pytest.raises(HashError):
        digest_file(f, "sha1")


def test_bad_input_is_error_not_match(tmp_path):
    f = tmp_path / "a"; f.write_bytes(b"x")
    assert verify(str(f), "zzzz").status == "error"
    assert verify(str(f), "abcd").status == "error"
    assert verify(str(tmp_path / "missing"), "0" * 64).status == "error"


def test_manifest_blocks_path_escape_and_reports_errors(tmp_path):
    d = tmp_path / "d"; d.mkdir(); (d / "ok.txt").write_text("ok")
    (tmp_path / "secret").write_text("s")
    h = hashlib.sha256(b"ok").hexdigest()
    (d / "SUMS").write_text(f"{h}  ok.txt\n{h}  ../secret\nnot a line\n")
    res = {r.path.split("/")[-1] if r.path.startswith("/") else r.path: r for r in verify_manifest(d / "SUMS")}
    assert res["ok.txt"].status == "match"
    assert res["../secret"].status == "error" and "escapes" in res["../secret"].detail
    assert res["line 3"].status == "error"


def test_exit_codes(tmp_path):
    f = tmp_path / "a"; f.write_bytes(b"x")
    good = hashlib.sha256(b"x").hexdigest()
    assert main(["verify", str(f), good]) == 0
    assert main(["verify", str(f), "0" * 64]) == 1
    assert main(["verify", str(tmp_path / "nope"), good]) == 2
    empty = tmp_path / "EMPTY"; empty.write_text("")
    assert main(["manifest", str(empty)]) == 2            # verifying nothing is not success
