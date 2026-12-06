"""Run checks against an approved target and build a structured report. error/skipped are never 'pass'."""
from __future__ import annotations

import json
import threading

from .checks import CHECKS, Check, Skip
from .target import Target, TargetError, resolve_target
from .vulnapp import serve

DISCLAIMER = ("Results describe this target at this moment, using harmless probes. A pass means the named "
              "behaviour was observed, not that the application is secure. 'error' and 'skipped' are NOT passes.")


def run_check(check: Check, t: Target) -> dict:
    base = {"id": check.id, "title": check.title, "owasp": check.owasp, "expected_behaviour": check.expected,
            "severity": check.severity, "severity_rationale": check.rationale,
            "reproduction_conditions": check.conditions, "recommended_fix": check.fix,
            "regression_test": f"tests/test_lab.py::test_check_matrix[{check.id}]"}
    try:
        ok, obs = check.run(t)
        return {**base, "status": "pass" if ok else "fail", "observed": obs}
    except Skip as s:
        return {**base, "status": "skipped", "observed": str(s)}
    except (OSError, TargetError, ValueError) as exc:
        return {**base, "status": "error", "observed": f"{exc.__class__.__name__}: {exc}"}


def run_all(url: str, allow: tuple[str, ...] = (), only: set[str] | None = None) -> dict:
    t = resolve_target(url, allow)          # raises TargetError for unapproved targets
    results = [run_check(c, t) for c in CHECKS if only is None or c.id in only]
    summary = {k: sum(r["status"] == k for r in results) for k in ("pass", "fail", "error", "skipped")}
    return {"target": t.base, "results": results, "summary": summary, "disclaimer": DISCLAIMER}


def exit_code(report: dict) -> int:
    s = report["summary"]
    if s["error"]:
        return 2
    return 1 if s["fail"] else 0


class LabServer:
    """Context manager: an in-process lab app on an ephemeral loopback port."""
    def __init__(self, mode: str):
        self.httpd = serve(mode)
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)

    @property
    def url(self) -> str:
        return f"http://127.0.0.1:{self.httpd.server_address[1]}"

    def __enter__(self):
        self.thread.start()
        return self

    def __exit__(self, *exc):
        self.httpd.shutdown(); self.httpd.server_close()


def verify_remediation() -> dict:
    """Vulnerable build must FAIL each check; the fixed build must PASS the same checks."""
    with LabServer("vulnerable") as v, LabServer("fixed") as f:
        before, after = run_all(v.url), run_all(f.url)
    flipped = [b["id"] for b, a in zip(before["results"], after["results"])
               if b["status"] == "fail" and a["status"] == "pass"]
    return {"vulnerable": before, "fixed": after, "flipped_to_pass": flipped,
            "verified": len(flipped) == len(before["results"]) and after["summary"]["pass"] == len(after["results"])}


def dumps(obj: dict) -> str:
    return json.dumps(obj, indent=2)
