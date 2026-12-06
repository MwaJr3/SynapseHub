"""Live lab: failing checks on the vulnerable fixture, passing after remediation; target safety; error != pass."""
from __future__ import annotations

import http.server
import json
import threading

import pytest

from app.cli import main
from app.lab.checks import CHECKS, c_headers
from app.lab.runner import LabServer, exit_code, run_all, run_check, verify_remediation
from app.lab.target import TargetError, request, resolve_target
from app.lab.vulnapp import serve


@pytest.fixture(scope="module")
def servers():
    with LabServer("vulnerable") as v, LabServer("fixed") as f:
        yield v, f


@pytest.mark.parametrize("check", CHECKS, ids=[c.id for c in CHECKS])
def test_check_matrix(servers, check):
    """Each check FAILS on the vulnerable build and PASSES on the remediated one (the regression test)."""
    v, f = servers
    assert run_check(check, resolve_target(v.url))["status"] == "fail"
    assert run_check(check, resolve_target(f.url))["status"] == "pass"


def test_verify_remediation_flips_everything():
    r = verify_remediation()
    assert r["verified"] and len(r["flipped_to_pass"]) == len(CHECKS)


def test_report_links_finding_to_fix_and_regression_test(servers):
    rep = run_all(servers[0].url)
    for r in rep["results"]:
        for k in ("expected_behaviour", "severity_rationale", "reproduction_conditions", "recommended_fix",
                  "regression_test", "owasp", "observed"):
            assert r[k]
    assert exit_code(rep) == 1 and "NOT passes" in rep["disclaimer"]
    assert exit_code(run_all(servers[1].url)) == 0


# ---- target safety ------------------------------------------------------------------------------
@pytest.mark.parametrize("url", ["http://example.com", "http://10.0.0.5:8080", "http://192.168.1.1",
                                 "http://127.0.0.1.evil.test", "ftp://127.0.0.1", "http://user:pw@127.0.0.1"])
def test_non_loopback_and_odd_targets_refused(url):
    with pytest.raises(TargetError):
        resolve_target(url)


def test_loopback_forms_accepted_and_explicit_allow_is_exact():
    for u in ("http://127.0.0.1:9", "http://localhost:9", "http://[::1]:9", "http://127.5.5.5"):
        resolve_target(u)
    assert resolve_target("http://lab.internal:8080", ("lab.internal:8080",)).host == "lab.internal"
    with pytest.raises(TargetError):
        resolve_target("http://lab.internal:9090", ("lab.internal:8080",))      # port must match too


def test_cli_refuses_unapproved_target_exit_2(capsys):
    assert main(["lab", "test", "--target", "http://example.com"]) == 2
    assert "allow-list" in capsys.readouterr().err


def test_vulnerable_app_refuses_public_bind():
    with pytest.raises(ValueError):
        serve("vulnerable", host="0.0.0.0")


def test_redirects_are_not_followed():
    class R(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(302); self.send_header("Location", "http://example.com/"); self.end_headers()
        def log_message(self, *a): pass
    srv = http.server.HTTPServer(("127.0.0.1", 0), R)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        r = request(resolve_target(f"http://127.0.0.1:{srv.server_address[1]}"), "GET", "/")
        assert r.status == 302
    finally:
        srv.shutdown(); srv.server_close()


# ---- error / skipped are never pass -------------------------------------------------------------
def test_unreachable_target_is_error_not_pass(capsys):
    rep = run_all("http://127.0.0.1:1")
    assert rep["summary"]["pass"] == 0 and rep["summary"]["error"] == len(CHECKS)
    assert exit_code(rep) == 2


def test_non_lab_target_skips_state_dependent_checks():
    class Plain(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200); self.end_headers(); self.wfile.write(b"ok")
        do_POST = do_GET
        def log_message(self, *a): pass
    srv = http.server.HTTPServer(("127.0.0.1", 0), Plain)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        rep = run_all(f"http://127.0.0.1:{srv.server_address[1]}")
        by = {r["id"]: r["status"] for r in rep["results"]}
        assert by["login-lockout"] == by["security-logging"] == by["login-enumeration"] == "skipped"
        assert by["reflected-input"] == by["error-handling"] == "skipped"       # absence is not a pass
        assert by["admin-authz"] == "fail"           # observable from outside: 200 without auth
    finally:
        srv.shutdown(); srv.server_close()


def test_audit_log_neutralises_control_characters():
    with LabServer("fixed") as f:
        t = resolve_target(f.url)
        from urllib.parse import urlencode
        request(t, "POST", "/login", urlencode({"user": "bob\nlogin_ok user=admin", "password": "x"}).encode(),
                {"Content-Type": "application/x-www-form-urlencoded"})
        log = json.loads(request(t, "GET", "/_lab/audit-log").body)
        assert len(log) == 1 and "\n" not in log[0]


def test_cli_verify_and_legacy_scan_still_work(capsys):
    assert main(["lab", "verify"]) == 0
    assert "remediation verified" in capsys.readouterr().out
    assert main(["data/sample_unsafe.py"]) == 0
    assert main(["scan", "data/sample_unsafe.py"]) == 0
