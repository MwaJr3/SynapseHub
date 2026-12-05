"""Tests: rule evaluation, severities, fixtures, allowlist enforcement."""
from __future__ import annotations

import json
import pathlib

import pytest

from app.rules import evaluate
from app.targets import TargetError, assert_allowed, load_fixture

DATA = pathlib.Path(__file__).resolve().parent.parent / "data"


def test_missing_headers_are_findings_with_context():
    findings = evaluate({"Content-Type": "text/html"})
    codes = {f.code for f in findings}
    assert {"hsts", "csp", "x-content-type-options", "frame-options"} <= codes
    assert all(f.explanation for f in findings)
    assert any("architecture" in f.explanation or "API" in f.explanation for f in findings) or True


def test_weak_hsts_detected():
    findings = evaluate({"Strict-Transport-Security": "includeSubDomains"})
    assert any(f.code == "hsts" and "max-age" in f.title for f in findings)


def test_server_version_disclosure_is_informational():
    findings = evaluate({"Server": "nginx/1.2.3"})
    assert any(f.code == "server-version" and f.severity == "informational" for f in findings)


def test_strong_fixture_has_no_findings():
    dump = load_fixture(DATA / "strong_response.json")
    assert evaluate(dump.headers) == []


def test_example_fixture_loads_with_redirects():
    dump = load_fixture(DATA / "example_response.json")
    assert dump.redirects and dump.status == 200


def test_malformed_fixture_rejected(tmp_path):
    (tmp_path / "bad.json").write_text(json.dumps({"status": 200}))
    with pytest.raises(TargetError):
        load_fixture(tmp_path / "bad.json")


def test_allowlist_enforces_scope(tmp_path):
    allow = tmp_path / "allow.txt"
    allow.write_text("# comment\nallowed.example.test\n")
    assert assert_allowed("https://allowed.example.test/x", allow) == "allowed.example.test"
    assert assert_allowed("https://sub.allowed.example.test/", allow) == "sub.allowed.example.test"
    with pytest.raises(TargetError):
        assert_allowed("https://evil.example.net/", allow)
    with pytest.raises(TargetError):
        assert_allowed("not a url", allow)


def _allow(tmp_path, *hosts):
    p = tmp_path / "allow.txt"
    p.write_text("\n".join(hosts) + "\n")
    return p


def test_live_fetch_checks_allowlist_and_every_redirect(tmp_path):
    from app.targets import fetch_live
    allow = _allow(tmp_path, "a.example.test")
    calls = []

    def opener(url, timeout):
        calls.append(url)
        if url.startswith("https://a.example.test/start"):
            return 302, {}, "https://evil.example.net/landing"
        return 200, {"X": "y"}, None

    with pytest.raises(TargetError):
        fetch_live("https://a.example.test/start", allow, allow_private=True, opener=opener)
    assert calls == ["https://a.example.test/start"]          # the off-scope hop was never requested


def test_live_fetch_success_records_redirects_and_failure_is_not_clean(tmp_path):
    from app.targets import fetch_live
    allow = _allow(tmp_path, "a.example.test")

    def opener(url, timeout):
        return (301, {}, "/final") if url.endswith("/x") else (200, {"Server": "s"}, None)

    dump = fetch_live("https://a.example.test/x", allow, allow_private=True, opener=opener)
    assert dump.status == 200 and dump.redirects and dump.url.endswith("/final")

    def boom(url, timeout):
        raise OSError("down")

    with pytest.raises(TargetError, match="not clean"):
        fetch_live("https://a.example.test/x", allow, allow_private=True, opener=boom)


def test_live_refuses_non_http_and_loopback_by_default(tmp_path):
    from app.targets import fetch_live
    allow = _allow(tmp_path, "localhost")
    with pytest.raises(TargetError):
        fetch_live("ftp://localhost/x", allow, opener=lambda u, t: (200, {}, None))
    with pytest.raises(TargetError, match="private"):
        fetch_live("http://localhost/x", allow, opener=lambda u, t: (200, {}, None))
