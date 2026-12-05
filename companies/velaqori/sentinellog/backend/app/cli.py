"""Standalone CLI for SentinelLog: parse, normalize, detect patterns, and export JSON/text/HTML."""
from __future__ import annotations

import argparse
from collections import Counter
import html
import json
import os
from pathlib import Path
import re
import stat
import sys
from typing import Sequence

from . import detection, parsing

_SECRET_PATTERNS = (
    re.compile(r"(?i)(password|passwd|pwd|secret|token|api[_-]?key)\s*[:=]\s*\S+"),
    re.compile(r"(?i)bearer\s+[A-Za-z0-9._\-+/=]+"),
)


def redact_sensitive(text: str) -> str:
    """Redact credential-like key=value or bearer strings from exported log snippets."""
    redacted = text
    redacted = _SECRET_PATTERNS[0].sub(r"\1=[REDACTED]", redacted)
    redacted = _SECRET_PATTERNS[1].sub("Bearer [REDACTED]", redacted)
    return redacted


def default_rules(
    *,
    failure_threshold: int = 5,
    spray_threshold: int = 3,
    window_minutes: int = 15,
) -> list[detection.RuleConfig]:
    return [
        detection.RuleConfig(
            id=1,
            name="Repeated failed logins",
            rule_type="repeated_failures",
            threshold=failure_threshold,
            window_minutes=window_minutes,
            severity="medium",
            description="Repeated authentication failures for the same user or source IP.",
            runbook="Review authentication source and verify with account owner.",
        ),
        detection.RuleConfig(
            id=2,
            name="Multi-account password spray",
            rule_type="multi_account_spray",
            threshold=spray_threshold,
            window_minutes=window_minutes,
            severity="high",
            description="One source IP failing across distinct accounts.",
            runbook="Inspect shared NAT/VPN status and block or rate-limit abusive sources.",
        ),
        detection.RuleConfig(
            id=3,
            name="Success after repeated failures",
            rule_type="success_after_failures",
            threshold=max(2, failure_threshold - 2),
            window_minutes=window_minutes * 2,
            severity="high",
            description="Successful login preceded by repeated failures on the same account.",
            runbook="Confirm whether password reset occurred or rotate credentials.",
        ),
        detection.RuleConfig(
            id=4,
            name="Application error spike",
            rule_type="error_spike",
            threshold=failure_threshold,
            window_minutes=window_minutes,
            severity="low",
            description="Elevated error concentration within the configured window.",
            runbook="Correlate with service deployment or upstream outage.",
        ),
    ]


def _read_bounded_file(path: Path, max_bytes: int) -> str:
    if isinstance(max_bytes, bool) or not isinstance(max_bytes, int) or max_bytes < 1:
        raise ValueError("max_bytes must be a positive integer")
    source = Path(path)
    if source.is_symlink():
        raise ValueError("symbolic links are not followed")
    flags = os.O_RDONLY | (getattr(os, "O_NOFOLLOW", 0))
    descriptor = os.open(source, flags)
    with os.fdopen(descriptor, "rb") as stream:
        meta = os.fstat(stream.fileno())
        if not stat.S_ISREG(meta.st_mode):
            raise ValueError("log input must be a regular file")
        if meta.st_size > max_bytes:
            raise ValueError(f"log file exceeds max_bytes limit ({max_bytes})")
        return stream.read().decode("utf-8", errors="replace")


def analyze_file(
    path: Path,
    *,
    failure_threshold: int = 5,
    spray_threshold: int = 3,
    window_minutes: int = 15,
    max_bytes: int = 5 * 1024 * 1024,
) -> dict:
    text = _read_bounded_file(path, max_bytes)
    parsed = parsing.parse_upload(path.name, text)
    events = [
        detection.EventView(
            id=idx,
            timestamp=rec.timestamp,
            event_type=rec.event_type,
            username=rec.username,
            source_ip=rec.source_ip,
            message=redact_sensitive(rec.message),
        )
        for idx, rec in enumerate(parsed.records, start=1)
    ]
    findings: list[dict] = []
    for rule in default_rules(
        failure_threshold=failure_threshold,
        spray_threshold=spray_threshold,
        window_minutes=window_minutes,
    ):
        for item in detection.run_rule(events, rule):
            item["evidence"]["sample_messages"] = [
                redact_sensitive(m) for m in item["evidence"].get("sample_messages", [])
            ]
            findings.append(item)

    by_type = Counter(e.event_type for e in events)
    by_user = Counter(e.username for e in events if e.username)
    by_ip = Counter(e.source_ip for e in events if e.source_ip)
    return {
        "file": str(path),
        "format": parsed.file_format,
        "counts": {
            "total_events": len(events),
            "parse_errors": len(parsed.errors),
            "successful_logins": by_type.get("auth_success", 0),
            "failed_logins": by_type.get("auth_failure", 0),
            "errors": by_type.get("error", 0),
            "other_events": by_type.get("info", 0),
            "findings": len(findings),
        },
        "top_users": by_user.most_common(10),
        "top_source_ips": by_ip.most_common(10),
        "chronology": detection.event_frequency(events),
        "findings": findings,
        "parse_errors": [
            {**err, "raw": redact_sensitive(str(err.get("raw", "")))}
            for err in parsed.errors[:25]
        ],
        "disclaimer": (
            "Detections are heuristic suspicious patterns over untrusted log input, "
            "not proof of malicious activity. Missing fields do not establish an attack."
        ),
    }


def _to_html(report: dict) -> str:
    esc = html.escape
    rows = "".join(
        f"<tr><td>{esc(f['severity'])}</td><td>{esc(f['rule_name'])}</td>"
        f"<td>{esc(f['title'])}</td><td>{esc(f['explanation'])}</td></tr>"
        for f in report["findings"]
    )
    c = report["counts"]
    return (
        "<!doctype html><meta charset='utf-8'><title>SentinelLog Report</title>"
        f"<h1>SentinelLog Report — {esc(report['file'])}</h1>"
        f"<p>Events: {c['total_events']} (success={c['successful_logins']}, "
        f"failed={c['failed_logins']}, errors={c['errors']}, parse_errors={c['parse_errors']})</p>"
        "<table border='1' cellpadding='4'><tr><th>Severity</th><th>Rule</th><th>Title</th><th>Explanation</th></tr>"
        f"{rows}</table><p><em>{esc(report['disclaimer'])}</em></p>"
    )


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="sentinellog",
        description="Analyze authentication and application logs locally (read-only).",
    )
    parser.add_argument("logfile", type=Path, help="Path to a .log, .txt, or .csv file")
    parser.add_argument("--failure-threshold", type=int, default=5)
    parser.add_argument("--spray-threshold", type=int, default=3)
    parser.add_argument("--window-minutes", type=int, default=15)
    parser.add_argument("--max-bytes", type=int, default=5 * 1024 * 1024)
    parser.add_argument("--json", action="store_true", dest="as_json", help="Emit JSON report")
    parser.add_argument("--html", type=Path, default=None, help="Optional destination path for HTML report")
    args = parser.parse_args(argv)

    if args.failure_threshold < 1 or args.spray_threshold < 1 or args.window_minutes < 1:
        print("sentinellog: error: thresholds and window_minutes must be >= 1", file=sys.stderr)
        return 2
    try:
        report = analyze_file(
            args.logfile,
            failure_threshold=args.failure_threshold,
            spray_threshold=args.spray_threshold,
            window_minutes=args.window_minutes,
            max_bytes=args.max_bytes,
        )
        if args.html is not None:
            args.html.write_text(_to_html(report), encoding="utf-8")
        if args.as_json:
            print(json.dumps(report, indent=2))
        else:
            c = report["counts"]
            print(
                f"Parsed {c['total_events']} event(s) (success={c['successful_logins']}, "
                f"failed={c['failed_logins']}, parse_errors={c['parse_errors']})"
            )
            for item in report["findings"]:
                print(f"[{item['severity']}] {item['title']}")
            print(report["disclaimer"])
        return 1 if report["findings"] else 0
    except (OSError, ValueError) as exc:
        print(f"sentinellog: error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
